// The album window on the right: folders first, then the photos inside them.
import { $, el, urlGroup, toast } from './dom.js';
import { t, placeName, dayRange, folderName } from '../i18n.js';
import { floorPhotos, MAX_FLOORS } from '../floors.js';
import { groupByFolder, sortFolders, addFolder, folderColour } from '../folders.js';
import { dateFields } from './dates.js';
import { createNotes } from './notes.js';
import { formatCoords } from '../geo.js';
import * as store from '../data/store.js';

/** onSave(place, photos): the place (its folders) and these photos changed and must be stored. */
export function createPanel({ onClose, onFiles, onOpenPhoto, onPick, onSave, onRemovePlace }) {
  const root = $('#panel'), grid = $('#grid'), moveTo = $('#move-to'), urls = urlGroup();
  let place = null, photos = [], ticket = 0;
  let openId = null;  // id of the open folder, or null while all folders are shown
  let picking = null; // { move: boolean, ids: Set } while the user is choosing photos

  $('#panel-close').onclick = onClose;
  $('#panel-input').onchange = e => { onFiles([...e.target.files], place, openId); e.target.value = ''; };
  $('#remove-place').onclick = () => onRemovePlace(place);
  const notes = createNotes({
    onSave: changed => store.savePlace(changed),
    suggestDate: () => place.folders?.find(f => f.id === openId)?.from,
  });

  async function show(next) {
    const mine = ++ticket;
    // Read the place again too: other screens may hold an older copy of its notes and folders
    const [list, saved] = await Promise.all([store.getPhotos(next.id), store.getPlaces()]);
    if (mine !== ticket) return; // a newer click won
    if (place?.id !== next.id) openId = null;
    place = saved.find(p => p.id === next.id) || next;
    photos = list;
    root.hidden = false;
    $('#panel-title').textContent = placeName(place);
    $('#panel-coords').textContent = formatCoords(place.lat, place.lon);
    $('#panel-count').textContent = t('photos', photos.length);
    notes.show(place);
    picking = null;
    render();
  }

  // ---- drawing ----------------------------------------------------------
  function render() {
    const groups = groupByFolder(photos, place.folders);
    const open = groups.find(g => g.folder && g.folder.id === openId);
    if (!open) openId = null;
    root.classList.toggle('picking', !!picking);
    $('#pick-start').hidden = !!picking || !!open || !photos.length;
    $('#pick-bar').hidden = !picking;
    if (picking) renderPickBar();
    urls.clear();
    if (picking) {
      const shown = picking.move ? [open || groups.find(g => !g.folder)] : groups.filter(g => g.photos.length);
      grid.replaceChildren(...shown.map(g => el('section', {}, g.folder && sectionName(g.folder), cards(g.photos))));
    } else if (open) {
      grid.replaceChildren(folderHead(open), open.photos.length ? cards(open.photos) : el('p', { className: 'fine', textContent: t('emptyFolder') }));
    } else {
      const loose = groups.find(g => !g.folder);
      grid.replaceChildren(...[
        el('div', { className: 'folders' }, ...groups.filter(g => g.folder).map(folderCard), newFolderCard()),
        loose && el('section', {},
          el('div', { className: 'line' }, el('h3', { textContent: t('loosePhotos') }), moveButton()),
          cards(loose.photos)),
      ].filter(Boolean));
    }
  }

  function cards(list) {
    return el('div', { className: 'cards' }, ...list.map((photo, i) => {
      const card = el('button', { type: 'button', className: 'card', onclick: () => (picking ? toggle(photo, card) : onOpenPhoto(place, list, i)) },
        el('img', { src: urls.make(photo.thumb), alt: photo.caption || photo.name, loading: 'lazy' }),
        el('span', { textContent: photo.caption || photo.name }));
      if (picking) card.setAttribute('aria-pressed', picking.ids.has(photo.id));
      return card;
    }));
  }

  const details = ({ folder, photos: list }) =>
    [folder.name && folder.from && dayRange(folder.from, folder.to), t('photos', list.length)].filter(Boolean).join(' · ');

  function folderCard(group) {
    const { folder } = group;
    const card = el('button', { type: 'button', className: 'folder', onclick: () => { openId = folder.id; render(); grid.querySelector('button')?.focus(); } },
      el('span', { className: 'folder-shape' }, ...group.photos.slice(0, 2).reverse().map(p => el('img', { src: urls.make(p.thumb), alt: '' })), el('i')),
      el('strong', { textContent: folderName(folder) }),
      el('small', { textContent: details(group) }));
    card.style.setProperty('--folder', folderColour(folder));
    return card;
  }

  function newFolderCard() {
    const card = el('button', { type: 'button', className: 'folder new', onclick: () => {
      const form = folderForm({}, values => {
        openId = addFolder(place, values).id;
        onSave(place, []);
      });
      card.parentElement.replaceWith(form);
      form.querySelector('input').focus();
    } }, el('span', { className: 'folder-shape' }, el('i', { textContent: '＋' })), el('strong', { textContent: t('newFolder') }));
    return card;
  }

  function sectionName(folder) {
    const mark = el('i', { className: 'mark-colour' });
    mark.style.background = folderColour(folder);
    return el('div', { className: 'line' }, mark, el('h3', { textContent: folderName(folder) }));
  }

  function folderHead(group) {
    const { folder } = group;
    const head = el('div', { className: 'folder-head' },
      el('button', { type: 'button', className: 'link', textContent: `← ${t('allFolders')}`, onclick: () => { openId = null; render(); } }),
      sectionName(folder),
      el('small', { textContent: details(group) }),
      el('div', { className: 'line' },
        el('button', { type: 'button', className: 'link', textContent: t('editFolder'), onclick: edit }),
        group.photos.length > 0 && moveButton(),
        el('button', { type: 'button', className: 'link', textContent: t('deleteFolder'), onclick: remove })));

    function edit() {
      const form = folderForm(folder, values => { Object.assign(folder, values); onSave(place, []); });
      head.replaceWith(form);
      form.querySelector('input').focus();
    }
    function remove() {
      if (!confirm(t('confirmFolder', folderName(folder)))) return;
      place.folders = place.folders.filter(f => f !== folder);
      openId = null;
      onSave(place, group.photos.map(p => ({ ...p, folderId: '' }))); // the photos stay in the album
    }
    return head;
  }

  /** Name and dates of a folder, used for new and existing ones. */
  function folderForm({ name = '', from = '', to = '' }, save) {
    const range = { from, to };
    const input = el('input', { type: 'text', maxLength: 60, value: name, placeholder: t('folderHint') });
    input.setAttribute('aria-label', t('folderName'));
    const form = el('form', { className: 'folder-form', onsubmit: e => {
      e.preventDefault();
      save({ name: input.value.trim(), ...range });
    } }, input, dateFields(range, 2), el('div', { className: 'line' },
      el('button', { type: 'submit', className: 'btn primary', textContent: t('done') }),
      el('button', { type: 'button', className: 'btn', textContent: t('cancel'), onclick: render })));
    return form;
  }

  // ---- choosing photos: for the landmark, or to move them ----------------
  const moveButton = () => el('button', { type: 'button', className: 'link', textContent: t('movePhotos'), onclick: () => start(true, []) });

  function start(move, ids) {
    picking = { move, ids: new Set(ids) };
    if (move) {
      const option = (value, textContent) => el('option', { value, textContent });
      moveTo.replaceChildren(
        ...sortFolders(place.folders).filter(f => f.id !== openId).map(f => option(f.id, folderName(f))),
        option('new', `＋ ${t('newFolder')}`),
        ...(openId ? [option('', t('noFolder'))] : []));
    }
    render();
  }

  function renderPickBar() {
    $('#pick-text').textContent = t(picking.move ? 'moveHint' : 'selectHint');
    $('#pick-count').textContent = picking.move ? t('photos', picking.ids.size) : t('picked', picking.ids.size, MAX_FLOORS);
    $('#move-line').hidden = !picking.move;
    $('#pick-done').textContent = t(picking.move ? 'move' : 'done');
    $('#pick-done').disabled = picking.move && !picking.ids.size;
  }

  function toggle(photo, card) {
    if (!picking.ids.delete(photo.id)) {
      if (!picking.move && picking.ids.size >= MAX_FLOORS) return toast(t('selectFull'));
      picking.ids.add(photo.id);
    }
    card.setAttribute('aria-pressed', picking.ids.has(photo.id));
    renderPickBar();
  }

  $('#pick-start').onclick = () => start(false, floorPhotos(photos, place.folders).map(p => p.id));
  $('#pick-cancel').onclick = () => { picking = null; render(); };
  $('#pick-done').onclick = () => {
    const { move, ids } = picking;
    picking = null;
    if (move) {
      const folderId = moveTo.value === 'new' ? addFolder(place).id : moveTo.value;
      openId = folderId || null; // show where the photos went
      onSave(place, photos.filter(p => ids.has(p.id)).map(p => ({ ...p, folderId })));
    } else {
      photos.forEach(p => { p.onLandmark = ids.has(p.id); });
      render();
      onPick(photos);
    }
  };

  return {
    show,
    hide() { ticket++; place = null; openId = null; picking = null; root.hidden = true; urls.clear(); },
    get place() { return place; },
    get openFolder() { return openId; },
    /** How much of the screen the panel covers, so the globe can move out of the way. */
    inset: () => (innerWidth > 700 ? { x: 380, y: 0 } : { x: 0, y: innerHeight * 0.55 }),
  };
}
