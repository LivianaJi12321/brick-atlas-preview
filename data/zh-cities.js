// Chinese names for well-known cities, because the online place search misses many of them.
// Cities in mainland China are in cn-cities.js.
// country: 'English name in cities.js=中文名' (other Chinese names for the same city come after a /; @lat,lon = not in cities.js)
const NAMES = {
  MO: 'Macau=澳门', TW: 'Kaohsiung=高雄|Taichung=台中|Tainan=台南|Hualien City=花莲',
  JP: 'Osaka=大阪|Nagoya=名古屋|Sapporo=札幌|Nara-shi=奈良|Kobe=神户|Fukuoka=福冈|Naha=那霸/冲绳|Yokohama=横滨|Hiroshima=广岛|Nagasaki=长崎|Sendai=仙台|Kanazawa=金泽|Hakodate=函馆|Kamakura=镰仓',
  KR: 'Busan=釜山|Jeju City=济州/济州岛|Incheon=仁川|Daegu=大邱', TH: 'Chiang Mai=清迈|Pattaya=芭提雅/芭堤雅@12.93,100.88',
  MY: 'Kuala Lumpur=吉隆坡|George Town=槟城|Malacca=马六甲|Kota Kinabalu=亚庇/沙巴', VN: 'Hanoi=河内|Ho Chi Minh City=胡志明市/胡志明/西贡|Da Nang=岘港|Nha Trang=芽庄',
  ID: 'Jakarta=雅加达', PH: 'Manila=马尼拉|Cebu City=宿务', KH: 'Phnom Penh=金边|Siem Reap=暹粒', IN: 'Mumbai=孟买|Delhi=德里|New Delhi=新德里|Bengaluru=班加罗尔', NP: 'Kathmandu=加德满都', LK: 'Colombo=科伦坡',
  QA: 'Doha=多哈', AE: 'Abu Dhabi=阿布扎比', IL: 'Jerusalem=耶路撒冷|Tel Aviv=特拉维夫',
  AU: 'Melbourne=墨尔本|Brisbane=布里斯班|Perth=珀斯|Adelaide=阿德莱德|Gold Coast=黄金海岸|Cairns=凯恩斯|Canberra=堪培拉|Hobart=霍巴特',
  NZ: 'Auckland=奥克兰|Wellington=惠灵顿|Christchurch=基督城|Queenstown=皇后镇@-45.03,168.66',
  US: 'Boston=波士顿|Washington, D.C.=华盛顿|Seattle=西雅图|Philadelphia=费城|Miami=迈阿密|Las Vegas=拉斯维加斯|Orlando=奥兰多|San Diego=圣迭戈/圣地亚哥|Houston=休斯顿|Dallas=达拉斯|Austin=奥斯汀|Atlanta=亚特兰大|Denver=丹佛|Portland=波特兰|New Orleans=新奥尔良|Nashville=纳什维尔|Phoenix=凤凰城|Detroit=底特律|San Jose=圣何塞|Minneapolis=明尼阿波利斯|Pittsburgh=匹兹堡|Salt Lake City=盐湖城|Anchorage=安克雷奇',
  CA: 'Vancouver=温哥华|Montréal=蒙特利尔|Ottawa=渥太华|Calgary=卡尔加里|Québec=魁北克',
  GB: 'Oxford=牛津|Cambridge=剑桥|Manchester=曼彻斯特|Liverpool=利物浦|Glasgow=格拉斯哥|Bath=巴斯@51.38,-2.36|York=约克|Bristol=布里斯托', IE: 'Dublin=都柏林',
  DE: 'Berlin=柏林|Frankfurt am Main=法兰克福|Hamburg=汉堡|Köln=科隆|Heidelberg=海德堡|Dresden=德累斯顿', AT: 'Vienna=维也纳|Salzburg=萨尔茨堡|Innsbruck=因斯布鲁克',
  CH: 'Zürich=苏黎世|Genève=日内瓦|Luzern=卢塞恩/琉森@47.05,8.31|Bern=伯尔尼', BE: 'Brussels=布鲁塞尔|Brugge=布鲁日', LU: 'Luxembourg=卢森堡',
  FR: 'Nice=尼斯|Lyon=里昂|Marseille=马赛|Bordeaux=波尔多|Strasbourg=斯特拉斯堡|Cannes=戛纳@43.55,7.01', MC: 'Monaco=摩纳哥',
  ES: 'Madrid=马德里|Sevilla=塞维利亚|Granada=格拉纳达|Valencia=瓦伦西亚', PT: 'Lisbon=里斯本|Porto=波尔图',
  IT: 'Milan=米兰|Florence=佛罗伦萨|Napoli=那不勒斯@40.85,14.27|Pisa=比萨@43.72,10.4|Verona=维罗纳|Torino=都灵@45.07,7.69|Bologna=博洛尼亚',
  DK: 'Copenhagen=哥本哈根', SE: 'Stockholm=斯德哥尔摩', NO: 'Oslo=奥斯陆|Bergen=卑尔根|Tromsø=特罗姆瑟@69.65,18.96', FI: 'Helsinki=赫尔辛基|Rovaniemi=罗瓦涅米@66.5,25.73', IS: 'Reykjavík=雷克雅未克',
  HU: 'Budapest=布达佩斯', PL: 'Warsaw=华沙|Kraków=克拉科夫', HR: 'Dubrovnik=杜布罗夫尼克@42.65,18.09|Zagreb=萨格勒布', RU: 'Saint Petersburg=圣彼得堡',
  ZA: 'Cape Town=开普敦|Johannesburg=约翰内斯堡', KE: 'Nairobi=内罗毕', MA: 'Casablanca=卡萨布兰卡', EG: 'Luxor=卢克索',
  BR: 'São Paulo=圣保罗', AR: 'Buenos Aires=布宜诺斯艾利斯', CL: 'Santiago=圣地亚哥', PE: 'Lima=利马', CU: 'Havana=哈瓦那',
};

/** [{ name, cc, zh: ['苏州', other names ...], at: [lat, lon] for the few cities that cities.js doesn't have }] */
export const ZH_CITIES = Object.entries(NAMES).flatMap(([cc, list]) => list.split('|').map(entry => {
  const [, name, zh, at] = entry.match(/^(.+)=([^@]+)(?:@(.+))?$/);
  return { name, cc, zh: zh.split('/'), at: at?.split(',').map(Number) };
}));
