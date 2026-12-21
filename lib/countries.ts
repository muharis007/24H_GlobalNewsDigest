import type { CountryCoord } from "@/types/news";

export interface CountryInfo extends CountryCoord {
  code: string;
  name: string;
  /** Names, demonyms and places that identify the country in a headline. */
  terms: string[];
}

// code | name | latitude | longitude | extra terms (the name is always a term)
const TABLE = `
AFG|Afghanistan|33.93|67.71|Afghan,Afghans,Kabul,Taliban,Kandahar
ALB|Albania|41.15|20.17|Albanian,Tirana
DZA|Algeria|28.03|1.66|Algerian,Algiers
AND|Andorra|42.55|1.6|Andorran
AGO|Angola|-11.2|17.87|Angolan,Luanda
ATG|Antigua and Barbuda|17.06|-61.8|Antigua
ARG|Argentina|-38.42|-63.62|Argentine,Argentinian,Buenos Aires,Milei
ARM|Armenia|40.07|45.04|Armenian,Yerevan
AUS|Australia|-25.27|133.77|Australian,Australians,Sydney,Melbourne,Canberra,Queensland,Brisbane,Perth
AUT|Austria|47.52|14.55|Austrian,Vienna
AZE|Azerbaijan|40.14|47.58|Azerbaijani,Baku
BHS|Bahamas|25.03|-77.4|Bahamian
BHR|Bahrain|26.07|50.55|Bahraini,Manama
BGD|Bangladesh|23.68|90.36|Bangladeshi,Dhaka
BRB|Barbados|13.19|-59.54|Barbadian
BLR|Belarus|53.71|27.95|Belarusian,Minsk,Lukashenko
BEL|Belgium|50.5|4.47|Belgian,Brussels
BLZ|Belize|17.19|-88.5|Belizean
BEN|Benin|9.31|2.32|Beninese
BTN|Bhutan|27.51|90.43|Bhutanese
BOL|Bolivia|-16.29|-63.59|Bolivian,La Paz
BIH|Bosnia and Herzegovina|43.92|17.68|Bosnia,Bosnian,Sarajevo
BWA|Botswana|-22.33|24.68|Gaborone
BRA|Brazil|-14.24|-51.93|Brazilian,Brasilia,Sao Paulo,São Paulo,Rio de Janeiro,Lula,Bolsonaro
BRN|Brunei|4.54|114.73|Bruneian
BGR|Bulgaria|42.73|25.49|Bulgarian,Sofia
BFA|Burkina Faso|12.24|-1.56|Burkinabe,Ouagadougou
BDI|Burundi|-3.37|29.92|Burundian
KHM|Cambodia|12.57|104.99|Cambodian,Phnom Penh
CMR|Cameroon|7.37|12.35|Cameroonian,Yaounde
CAN|Canada|56.13|-106.35|Canadian,Canadians,Ottawa,Toronto,Quebec,Alberta,Vancouver
CPV|Cape Verde|16.0|-24.01|Cabo Verde
CAF|Central African Republic|6.61|20.94|Bangui
TCD|Chad|15.45|18.73|Chadian,N'Djamena
CHL|Chile|-35.68|-71.54|Chilean,Santiago
CHN|China|35.86|104.19|Chinese,Beijing,Shanghai,Xi Jinping,Hong Kong,Xinjiang
COL|Colombia|4.57|-74.3|Colombian,Bogota,Bogotá,Petro
COM|Comoros|-11.65|43.33|Comorian
COG|Republic of the Congo|-0.23|15.83|Congo-Brazzaville,Brazzaville
COD|DR Congo|-4.04|21.76|DRC,Democratic Republic of the Congo,Democratic Republic of Congo,Congo,Congolese,Kinshasa,Goma,M23
CRI|Costa Rica|9.75|-83.75|Costa Rican
CIV|Ivory Coast|7.54|-5.55|Côte d'Ivoire,Cote d'Ivoire,Ivorian,Abidjan
HRV|Croatia|45.1|15.2|Croatian,Zagreb
CUB|Cuba|21.52|-77.78|Cuban,Cubans,Havana
CYP|Cyprus|35.13|33.43|Cypriot,Nicosia
CZE|Czechia|49.82|15.47|Czech Republic,Czech,Prague
DNK|Denmark|56.26|9.5|Danish,Copenhagen
DJI|Djibouti|11.83|42.59|Djiboutian
DMA|Dominica|15.41|-61.37|
DOM|Dominican Republic|18.74|-70.16|Santo Domingo
ECU|Ecuador|-1.83|-78.18|Ecuadorian,Ecuadorean,Quito,Guayaquil,Noboa
EGY|Egypt|26.82|30.8|Egyptian,Egyptians,Cairo,Sinai
SLV|El Salvador|13.79|-88.9|Salvadoran,Bukele
GNQ|Equatorial Guinea|1.65|10.27|Malabo
ERI|Eritrea|15.18|39.78|Eritrean,Asmara
EST|Estonia|58.6|25.01|Estonian,Tallinn
SWZ|Eswatini|-26.52|31.47|Swaziland
ETH|Ethiopia|9.14|40.49|Ethiopian,Addis Ababa,Tigray
FJI|Fiji|-17.71|178.07|Fijian,Suva
FIN|Finland|61.92|25.75|Finnish,Helsinki
FRA|France|46.22|2.21|French,Paris,Macron,Marseille
GAB|Gabon|-0.8|11.61|Gabonese,Libreville
GMB|Gambia|13.44|-15.31|Gambian,Banjul
GEO|Georgia|42.32|43.36|Georgian,Tbilisi
DEU|Germany|51.16|10.45|German,Germans,Berlin,Munich,Merz
GHA|Ghana|7.95|-1.02|Ghanaian,Accra
GRC|Greece|39.07|21.82|Greek,Greeks,Athens
GRL|Greenland|71.71|-42.6|Greenlandic,Greenlanders,Nuuk
GRD|Grenada|12.12|-61.68|Grenadian
GTM|Guatemala|15.78|-90.23|Guatemalan
GIN|Guinea|9.95|-9.7|Guinean,Conakry
GNB|Guinea-Bissau|11.8|-15.18|Bissau
GUY|Guyana|4.86|-58.93|Guyanese
HTI|Haiti|18.97|-72.29|Haitian,Haitians,Port-au-Prince
HND|Honduras|15.2|-86.24|Honduran,Tegucigalpa
HUN|Hungary|47.16|19.5|Hungarian,Budapest,Orban,Orbán
ISL|Iceland|64.96|-19.02|Icelandic,Reykjavik
IND|India|20.59|78.96|Indian,Indians,New Delhi,Delhi,Mumbai,Modi,Kerala,Bengaluru
IDN|Indonesia|-0.79|113.92|Indonesian,Jakarta,Bali,Sumatra,Prabowo
IRN|Iran|32.42|53.68|Iranian,Iranians,Tehran,Khamenei
IRQ|Iraq|33.22|43.67|Iraqi,Baghdad
IRL|Ireland|53.41|-8.24|Irish,Dublin
ISR|Israel|31.04|34.85|Israeli,Israelis,Netanyahu,Tel Aviv,IDF
ITA|Italy|41.87|12.56|Italian,Italians,Rome,Milan,Meloni
JAM|Jamaica|18.11|-77.3|Jamaican
JPN|Japan|36.2|138.25|Japanese,Tokyo,Osaka
JOR|Jordan|30.58|36.24|Jordanian,Amman
KAZ|Kazakhstan|48.02|66.92|Kazakh,Astana
KEN|Kenya|-0.02|37.91|Kenyan,Kenyans,Nairobi
KIR|Kiribati|1.87|-157.36|
XKX|Kosovo|42.6|20.9|Kosovar,Pristina
KWT|Kuwait|29.31|47.48|Kuwaiti
KGZ|Kyrgyzstan|41.2|74.77|Kyrgyz,Bishkek
LAO|Laos|19.86|102.5|Laotian,Vientiane
LVA|Latvia|56.88|24.6|Latvian,Riga
LBN|Lebanon|33.85|35.86|Lebanese,Beirut,Hezbollah
LSO|Lesotho|-29.61|28.23|Basotho
LBR|Liberia|6.43|-9.43|Liberian,Monrovia
LBY|Libya|26.33|17.23|Libyan,Tripoli,Benghazi
LIE|Liechtenstein|47.17|9.56|
LTU|Lithuania|55.17|23.88|Lithuanian,Vilnius
LUX|Luxembourg|49.82|6.13|
MDG|Madagascar|-18.77|46.87|Malagasy,Antananarivo
MWI|Malawi|-13.25|34.3|Malawian,Lilongwe
MYS|Malaysia|4.21|101.97|Malaysian,Kuala Lumpur
MDV|Maldives|3.2|73.22|Maldivian
MLI|Mali|17.57|-4.0|Malian,Bamako
MLT|Malta|35.94|14.38|Maltese,Valletta
MHL|Marshall Islands|7.13|171.18|Marshallese
MRT|Mauritania|21.01|-10.94|Mauritanian,Nouakchott
MUS|Mauritius|-20.35|57.55|Mauritian
MEX|Mexico|23.63|-102.55|Mexican,Mexicans,Sheinbaum
FSM|Micronesia|6.89|158.22|
MDA|Moldova|47.41|28.37|Moldovan,Chisinau
MCO|Monaco|43.74|7.42|Monegasque
MNG|Mongolia|46.86|103.85|Mongolian,Ulaanbaatar
MNE|Montenegro|42.71|19.37|Montenegrin,Podgorica
MAR|Morocco|31.79|-7.09|Moroccan,Rabat,Casablanca
MOZ|Mozambique|-18.67|35.53|Mozambican,Maputo
MMR|Myanmar|21.91|95.96|Burma,Burmese,Naypyidaw,Yangon,Rohingya
NAM|Namibia|-22.96|18.49|Namibian,Windhoek
NRU|Nauru|-0.52|166.93|
NPL|Nepal|28.39|84.12|Nepali,Nepalese,Kathmandu
NLD|Netherlands|52.13|5.29|Dutch,Amsterdam,The Hague,Rotterdam
NZL|New Zealand|-40.9|174.89|New Zealander,New Zealanders,Auckland,Christchurch
NIC|Nicaragua|12.87|-85.21|Nicaraguan,Managua,Ortega
NER|Niger|17.61|8.08|Nigerien,Niamey
NGA|Nigeria|9.08|8.67|Nigerian,Nigerians,Abuja,Lagos,Tinubu,Boko Haram
PRK|North Korea|40.34|127.51|North Korean,Pyongyang,Kim Jong Un
MKD|North Macedonia|41.61|21.75|Macedonian,Skopje
NOR|Norway|60.47|8.47|Norwegian,Oslo
OMN|Oman|21.47|55.97|Omani,Muscat
PAK|Pakistan|30.37|69.34|Pakistani,Pakistanis,Islamabad,Karachi,Lahore,Punjab,Sindh,Balochistan,Peshawar,Khyber,PSX
PLW|Palau|7.51|134.58|Palauan
PSE|Palestine|31.95|35.23|Palestinian,Palestinians,Gaza,West Bank,Hamas,Ramallah
PAN|Panama|8.54|-80.78|Panamanian
PNG|Papua New Guinea|-6.31|143.96|Port Moresby
PRY|Paraguay|-23.44|-58.44|Paraguayan,Asuncion
PER|Peru|-9.19|-75.01|Peruvian,Lima
PHL|Philippines|12.88|121.77|Philippine,Filipino,Filipinos,Manila,Marcos,Duterte
POL|Poland|51.92|19.15|Polish,Warsaw,Tusk
PRT|Portugal|39.4|-8.22|Portuguese,Lisbon
PRI|Puerto Rico|18.22|-66.59|Puerto Rican
QAT|Qatar|25.35|51.18|Qatari,Doha
ROU|Romania|45.94|24.97|Romanian,Bucharest
RUS|Russia|61.52|105.31|Russian,Russians,Moscow,Putin,Kremlin,Chechnya
RWA|Rwanda|-1.94|29.87|Rwandan,Kigali,Kagame
KNA|Saint Kitts and Nevis|17.36|-62.78|St Kitts
LCA|Saint Lucia|13.91|-60.98|St Lucia
VCT|Saint Vincent and the Grenadines|12.98|-61.29|St Vincent
WSM|Samoa|-13.76|-172.1|Samoan
SMR|San Marino|43.94|12.46|
STP|Sao Tome and Principe|0.19|6.61|Sao Tome
SAU|Saudi Arabia|23.88|45.07|Saudi,Saudis,Riyadh,Jeddah,NEOM,Makkah,Madinah
SEN|Senegal|14.5|-14.45|Senegalese,Dakar
SRB|Serbia|44.02|21.01|Serbian,Belgrade,Vucic
SYC|Seychelles|-4.68|55.49|
SLE|Sierra Leone|8.46|-11.78|Freetown
SGP|Singapore|1.35|103.82|Singaporean,Singaporeans
SVK|Slovakia|48.67|19.7|Slovak,Bratislava
SVN|Slovenia|46.15|14.99|Slovenian,Ljubljana
SLB|Solomon Islands|-9.65|160.16|Honiara
SOM|Somalia|5.15|46.2|Somali,Mogadishu,Somaliland,al-Shabaab
ZAF|South Africa|-30.56|22.94|South African,South Africans,Johannesburg,Pretoria,Cape Town,Ramaphosa,Durban
KOR|South Korea|35.9|127.76|South Korean,South Koreans,Seoul
SSD|South Sudan|6.88|31.31|South Sudanese,Juba
ESP|Spain|40.46|-3.75|Spanish,Madrid,Barcelona,Catalonia
LKA|Sri Lanka|7.87|80.77|Sri Lankan,Colombo
SDN|Sudan|12.86|30.22|Sudanese,Khartoum,Darfur,RSF
SUR|Suriname|3.92|-56.03|Surinamese,Paramaribo
SWE|Sweden|60.13|18.64|Swedish,Stockholm
CHE|Switzerland|46.82|8.23|Swiss,Geneva,Zurich,Davos
SYR|Syria|34.8|38.99|Syrian,Syrians,Damascus,Aleppo
TWN|Taiwan|23.7|120.96|Taiwanese,Taipei
TJK|Tajikistan|38.86|71.28|Tajik,Dushanbe
TZA|Tanzania|-6.37|34.89|Tanzanian,Dar es Salaam,Zanzibar,Dodoma
THA|Thailand|15.87|100.99|Thai,Bangkok
TLS|East Timor|-8.87|125.73|Timor-Leste,Timorese
TGO|Togo|8.62|0.82|Togolese
TON|Tonga|-21.18|-175.2|Tongan
TTO|Trinidad and Tobago|10.69|-61.22|Trinidad,Trinidadian
TUN|Tunisia|33.89|9.54|Tunisian,Tunis
TUR|Turkey|38.96|35.24|Turkish,Turkiye,Türkiye,Ankara,Istanbul,Erdogan
TKM|Turkmenistan|38.97|59.56|Turkmen,Ashgabat
TUV|Tuvalu|-7.11|177.65|
UGA|Uganda|1.37|32.29|Ugandan,Kampala,Museveni
UKR|Ukraine|48.37|31.16|Ukrainian,Ukrainians,Kyiv,Zelensky,Zelenskyy,Odesa,Kharkiv,Donetsk
ARE|United Arab Emirates|23.42|53.85|UAE,Emirates,Emirati,Dubai,Abu Dhabi,Sharjah
GBR|United Kingdom|55.37|-3.43|UK,Britain,British,Britons,England,English,Scotland,Scottish,Wales,Welsh,London,Northern Ireland,Starmer
USA|United States|37.09|-95.71|US,USA,U.S.,America,American,Americans,Washington,Trump,White House,New York,California,Texas,Florida,Pentagon
URY|Uruguay|-32.52|-55.77|Uruguayan,Montevideo
UZB|Uzbekistan|41.38|64.59|Uzbek,Tashkent
VUT|Vanuatu|-15.38|166.96|Port Vila
VAT|Vatican City|41.9|12.45|Vatican,Holy See
VEN|Venezuela|6.42|-66.59|Venezuelan,Venezuelans,Caracas,Maduro
VNM|Vietnam|14.06|108.28|Vietnamese,Hanoi,Ho Chi Minh
YEM|Yemen|15.55|48.52|Yemeni,Sanaa,Aden,Houthi,Houthis
ZMB|Zambia|-13.13|27.85|Zambian,Lusaka
ZWE|Zimbabwe|-19.02|29.15|Zimbabwean,Harare
`;

export const COUNTRIES: CountryInfo[] = TABLE.trim()
  .split("\n")
  .map((line) => {
    const [code, name, lat, lng, terms] = line.split("|");
    return { code, name, lat: Number(lat), lng: Number(lng), terms: [name, ...terms.split(",").filter(Boolean)] };
  });

const BY_CODE = new Map(COUNTRIES.map((c) => [c.code, c]));

export function getCountry(code: string): CountryInfo | null {
  return BY_CODE.get(code) ?? null;
}

export function getCountryCoords(code: string): CountryCoord | null {
  return getCountry(code);
}

// Matching is case-sensitive so "US" does not match the word "us". The leading group
// stands in for a lookbehind, which older versions of Safari cannot parse.
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const MATCHERS = COUNTRIES.map((c) => ({
  code: c.code,
  pattern: new RegExp(
    `(^|[^\\p{L}\\p{N}])(${[...c.terms].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|")})(?![\\p{L}\\p{N}])`,
    "u"
  ),
}));

/** Codes of the countries named in the text, in order of appearance. */
export function findCountries(text: string): string[] {
  // "South American leaders" is about a region, not the United States
  const cleaned = text.replace(/\b(?:Latin|South|Central|North) America(?:ns?)?\b/g, (match) => "_".repeat(match.length));
  const found: { code: string; index: number; length: number }[] = [];
  for (const { code, pattern } of MATCHERS) {
    const match = pattern.exec(cleaned);
    if (match) found.push({ code, index: match.index + match[1].length, length: match[2].length });
  }
  // Drop names inside longer ones, such as "Guinea" in "Papua New Guinea"
  return found
    .filter((a) => !found.some((b) => b !== a && b.length > a.length && b.index <= a.index && b.index + b.length >= a.index + a.length))
    .sort((a, b) => a.index - b.index)
    .map((f) => f.code);
}
