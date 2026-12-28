// All texts of the site, in three languages, in one place.
// Text markup ([[name]], ((long name)), ~) is explained in src/lib/typo.js.
//
// English is the approved source. Russian and Montenegrin are translations of it:
// have Russian proofread by a native reader before changing anything there.

/** Things that are the same in every language. */
export const shared = {
	url: 'https://ivanboskovic.com',
	transfermarkt: 'https://www.transfermarkt.com/ivan-boskovic/profil/trainer/106084',
	instagram: 'https://www.instagram.com/bole_mne',
	// the year of the copyright line: the year of the build, and the site is built every day
	year: new Date().getFullYear(),
	// Credit line on the foot of the last page: "Powered by <name>", the same in every language.
	// The name opens a letter to this address.
	poweredBy: 'neper',
	poweredByMail: 'petar.boskovic@neper.me',
	// Contact form: shown when this is set, hidden when it is empty.
	// The form posts to this address, where its mail service answers (worker/contact.js, run by Cloudflare).
	contactEndpoint: '/api/contact',
};

/** Languages: code (used for <html lang> and hyphenation), URL prefix, label on the switch. */
export const languages = [
	{ code: 'en', prefix: '', label: 'EN', name: 'English' },
	{ code: 'ru', prefix: '/ru', label: 'RU', name: 'Русский' },
	{ code: 'cnr', prefix: '/mne', label: 'MNE', name: 'Crnogorski' },
];

export const content = {
	en: {
		meta: {
			title: 'Ivan Bošković | Head coach, FC Bunyodkor',
			description:
				'Official website of football coach Ivan Bošković: coaching career, honours, playing career and contact.',
		},
		nav: {
			home: 'Home',
			career: 'Coaching career',
			honours: 'Honours',
			playing: 'Playing career',
			path: 'Career path',
			contact: 'Contact',
			menu: 'Menu',
			close: 'Close',
			sections: 'Sections',
			pages: 'Pages',
			language: 'Language',
			theme: 'Light theme',
		},
		hero: {
			role: ['Head coach', 'FC~Bunyodkor'],
			name: ['Ivan', 'Bošković'],
			lede: [
				'Named coach of the~season in the~2024 [[Uzbekistan Super League]].',
				'Eight years on the touchline in Uzbekistan, Thailand and~Montenegro.',
			],
			cta: 'Contact',
			// the club's last match at the top of the first page (src/content/match.json, written by match/sync.mjs)
			last: 'Last match',
			// American order in English (Dec 9; December 9, 2026)
			locale: 'en-US',
			alt: 'Ivan Bošković speaking at a press conference',
		},
		facts: [
			{ label: 'Licence', value: 'AFC Pro', note: 'Uzbekistan Football~Association', short: 'Uzbekistan FA' },
			{ label: 'Licence', value: 'UEFA A', note: 'Football Association of~Montenegro', short: 'Montenegro FA' },
			{ label: '2024 season', value: 'Coach of the season', note: 'Uzbekistan Super~League', accent: true },
			{ label: 'Languages', value: 'English, Russian', note: 'Thai and~French' },
		],
		career: {
			heading: 'Coaching career',
			intro:
				'From a player-coach role in Thailand to academy and first-team football in Uzbekistan, with a spell at home in Montenegro along [[the way]].',
			more: 'Full record on Transfermarkt',
			rows: [
				{ years: '2026 – Now', now: true, club: 'FC~Bunyodkor', role: 'Head~coach, Uzbekistan' },
				{ years: '2023 – 26', club: 'FC~Sogdiana', role: 'Head~coach, Uzbekistan' },
				{
					years: '2022',
					club: 'FC~Bunyodkor',
					roles: ['Head of youth~development', 'U21 head~coach', 'first-team head~coach'],
				},
				{ years: '2020 – 21', club: 'FC~Bunyodkor~U19', role: 'Head~coach, Uzbekistan' },
				{ years: '2019', club: 'FC~Lampang', role: 'Assistant~coach, [[Thailand League 2]]' },
				{ years: '2019', club: 'FC~Iskra~U16', role: 'Head~coach, Montenegro' },
				{ years: '2018', club: 'FC~Satun~United', role: 'Assistant~coach, Thailand' },
				{ years: '2018', club: 'FC~Huai~Taleng', role: 'Head~coach and~player, Thailand' },
			],
		},
		photos: {
			alt: [
				'On the touchline on matchday',
				'Talking to the referee during a match',
				'On the pitch before kick-off',
			],
		},
		honours: {
			heading: 'Honours',
			year: '2024',
			title: 'Coach of the season',
			caption: ['[[Uzbekistan Super League]], with [[FC Sogdiana]].', 'Named by Transfermarkt and~[[championat.asia]].'],
		},
		playing: {
			heading: 'Playing career',
			stats: [
				{
					number: '28',
					title: 'Goals in one league~season',
					text: '[[Montenegrin First League]] record, set with [[OFK Grbalj]] in~2010. It~still~stands.',
				},
				{
					number: '10',
					title: 'Goals in the [[2011 AFC Cup]]',
					text: 'Top scorer of the tournament, and winner of~it, with [[Nasaf Qarshi]].',
				},
				{ number: '2014', title: 'League top scorer and~MVP', text: 'With [[Nakhon Ratchasima]] in~Thailand.' },
			],
			clubs: [
				{ country: 'Montenegro', list: ['Iskra', 'Sutjeska', 'Budućnost', '[[OFK Grbalj]]'] },
				{ country: 'Serbia', list: ['Vojvodina', '[[Borac Čačak]]'] },
				{ country: 'North~Macedonia', list: ['[[Makedonija GjP]]'] },
				{ country: 'France', list: ['[[SCO Angers]]'] },
				{ country: 'Uzbekistan', list: ['[[Nasaf Qarshi]]'] },
				{
					country: 'Thailand',
					list: ['Chonburi', 'Sriracha', '[[Nakhon Ratchasima]]', '[[BEC Tero]]', 'Sisaket', 'Krabi', 'Rayong', '[[Huai Taleng]]'],
				},
			],
		},
		path: {
			heading: 'Career path',
			alt: 'Ivan Bošković, portrait',
			// Based on the About page of the previous site. The moves of 2004 and 2005 are as confirmed by the
			// owner: SCO Angers in the summer of 2004, Budućnost in the winter of 2005. No other fact was added.
			text: [
				'Born in Podgorica, then part of [[SR Montenegro]] in [[SFR Yugoslavia]], he started out at his hometown club, (([[FC Iskra]] Danilovgrad)). In~1999 he moved to (([[FC Sutjeska]] Nikšić)), an established top-flight side at the time. The summer of~2004 took him to France, where he joined [[SCO Angers]] in [[Ligue 2]], the country’s second division. In the winter of~2005 he came back to Montenegro and signed for (([[FC Budućnost]] Podgorica)), Sutjeska’s biggest Montenegrin rivals, who were then playing in the [[First League]] of Serbia and~Montenegro.',
				'When the leagues of Serbia and Montenegro went their separate ways in the summer of~2006, he left Budućnost for the Serbian SuperLiga, playing for [[FC Vojvodina]] in the 2006–07~season and for (([[FC Borac]] Čačak)) in~2007–08.',
				'In the summer of~2008 he returned to Montenegro to sign for [[First League]] side [[OFK Grbalj]]. He stayed for three seasons and in~2010 finished as the league’s top scorer with 28~goals. In~2011 he moved to Uzbekistan and joined [[Nasaf Qarshi]], with whom he won the 2011 [[AFC Cup]], ending the tournament as its top scorer with 10~goals.',
			],
			nicknames: 'Nicknames: “Boskogoal” and~“Boshdagol”.',
		},
		contact: {
			heading: 'Contact',
			transfermarkt: 'Transfermarkt profile',
			instagram: 'Instagram profile',
			form: {
				name: 'Name',
				email: 'Email',
				message: 'Message',
				send: 'Send message',
				sending: 'Sending…',
				sent: 'Thank you. Your message has been sent.',
				failed: 'The message could not be sent. Please try again later.',
			},
		},
		footer: { copyright: 'Ivan Bošković', privacy: 'Privacy policy' },
		privacy: {
			title: 'Privacy policy',
			description: 'How the website of Ivan Bošković handles personal data.',
			back: 'Back to the website',
			text: [
				'This website does not use analytics, advertising or tracking cookies, and it loads no content from third-party services.',
				'The website is delivered through Cloudflare. To deliver pages and protect the site from attacks, Cloudflare processes technical data such as your IP address and may set a cookie that is strictly necessary for security.',
				'The website is run by neper, who is responsible for the personal data processed on it; neper can be reached through the link at the foot of the website.',
			],
			// shown only while the contact form is switched on
			form: [
				'If you send a message through the contact form, your name, email address and message are delivered to Ivan Bošković by email, sent through Cloudflare’s email service. They are used only to reply to you, are not passed on to anyone else and are not used for marketing.',
				'To have your message deleted, send a request through the contact form.',
			],
			updated: 'Last updated: December 2026',
		},
		notFound: { title: 'Page not found', text: 'This page does not exist.', back: 'Back to the website' },
	},

	ru: {
		meta: {
			title: 'Иван Бошкович | Главный тренер, ФК «Бунёдкор»',
			description:
				'Официальный сайт футбольного тренера Ивана Бошковича: тренерская карьера, награды, карьера игрока и контакты.',
		},
		nav: {
			home: 'Главная',
			career: 'Тренерская карьера',
			honours: 'Награды',
			playing: 'Карьера игрока',
			path: 'Карьерный путь',
			contact: 'Контакты',
			menu: 'Меню',
			close: 'Закрыть',
			sections: 'Разделы',
			pages: 'Страницы',
			language: 'Язык',
			theme: 'Светлая тема',
		},
		hero: {
			role: ['Главный тренер', 'ФК~«Бунёдкор»'],
			name: ['Иван', 'Бошкович'],
			lede: [
				'Признан тренером сезона в~[[Суперлиге Узбекистана]] 2024~года.',
				'Восемь лет на тренерском мостике в Узбекистане, Таиланде и~Черногории.',
			],
			cta: 'Контакты',
			last: 'Последний матч',
			locale: 'ru',
			// the clubs of the league in Russian, by the first word of the name the source gives (mash'al: mashal)
			clubs: {
				bunyodkor: 'Бунёдкор', pakhtakor: 'Пахтакор', neftchi: 'Нефтчи', navbahor: 'Навбахор', nasaf: 'Насаф',
				lokomotiv: 'Локомотив', okmk: 'АГМК', agmk: 'АГМК', buxoro: 'Бухара', bukhara: 'Бухара', qizilqum: 'Кызылкум',
				dinamo: 'Динамо', sogdiana: 'Согдиана', andijon: 'Андижан', andijan: 'Андижан', surkhon: 'Сурхан',
				xorazm: 'Хорезм', khorazm: 'Хорезм', kokand: 'Коканд 1912', mashal: 'Машъал', metallurg: 'Металлург',
				turon: 'Турон', shortan: 'Шуртан', olympic: 'Олимпик',
			},
			alt: 'Иван Бошкович на пресс-конференции',
		},
		facts: [
			{ label: 'Лицензия', value: 'AFC Pro', note: 'Ассоциация футбола~Узбекистана', short: 'АФУ' },
			{ label: 'Лицензия', value: 'UEFA A', note: 'Футбольный союз~Черногории', short: 'ФСЧ' },
			{ label: 'Сезон 2024', value: 'Тренер сезона', note: 'Суперлига~Узбекистана', accent: true },
			{ label: 'Языки', value: 'Английский, русский', note: 'Тайский и~французский' },
		],
		career: {
			heading: 'Тренерская карьера',
			intro:
				'От играющего тренера в Таиланде до работы в академии и первой команде в Узбекистане, с периодом дома, [[в Черногории]].',
			more: 'Полная статистика на Transfermarkt',
			rows: [
				{ years: '2026 – Н. В.', now: true, club: 'ФК~«Бунёдкор»', role: 'Главный~тренер, Узбекистан' },
				{ years: '2023 – 26', club: 'ФК~«Согдиана»', role: 'Главный~тренер, Узбекистан' },
				{
					years: '2022',
					club: 'ФК~«Бунёдкор»',
					roles: ['Руководитель молодёжного~направления', 'главный~тренер U-21', 'главный~тренер'],
				},
				{ years: '2020 – 21', club: 'ФК~«Бунёдкор»~U-19', role: 'Главный~тренер, Узбекистан' },
				{ years: '2019', club: 'ФК~«Лампанг»', role: 'Ассистент~тренера, [[Тайская лига 2]]' },
				{ years: '2019', club: 'ФК~«Искра»~U-16', role: 'Главный~тренер, Черногория' },
				{ years: '2018', club: 'ФК~«Сатун~Юнайтед»', role: 'Ассистент~тренера, Таиланд' },
				{ years: '2018', club: 'ФК~«Хуай~Таленг»', role: 'Играющий главный~тренер, Таиланд' },
			],
		},
		photos: {
			alt: ['У бровки во время матча', 'Разговор с судьёй во время матча', 'На поле перед началом матча'],
		},
		honours: {
			heading: 'Награды',
			year: '2024',
			title: 'Тренер сезона',
			caption: ['[[Суперлига Узбекистана]], [[ФК «Согдиана»]].', 'По версии Transfermarkt и~[[championat.asia]].'],
		},
		playing: {
			heading: 'Карьера игрока',
			stats: [
				{
					number: '28',
					title: 'Голов за сезон~чемпионата',
					text: 'Рекорд Первой~лиги Черногории: 2010~год, [[ОФК «Грбаль»]]. Не побит до~сих~пор.',
				},
				{
					number: '10',
					title: 'Голов в [[Кубке АФК 2011]]',
					text: 'Лучший бомбардир и победитель турнира в составе [[«Насафа» (Карши)]].',
				},
				{
					number: '2014',
					title: 'Лучший бомбардир и~MVP',
					text: 'Чемпионат Таиланда, клуб [[«Накхонратчасима»]].',
				},
			],
			clubs: [
				{ country: 'Черногория', list: ['Искра', 'Сутьеска', 'Будучност', '[[ОФК Грбаль]]'] },
				{ country: 'Сербия', list: ['Войводина', '[[Борац Чачак]]'] },
				{ country: 'Северная~Македония', list: ['[[Македония ГП]]'] },
				{ country: 'Франция', list: ['Анже'] },
				{ country: 'Узбекистан', list: ['[[Насаф Карши]]'] },
				{
					country: 'Таиланд',
					list: ['Чонбури', 'Срирача', 'Накхонратчасима', '[[БЕК Теро]]', 'Сисакет', 'Краби', 'Районг', '[[Хуай Таленг]]'],
				},
			],
		},
		path: {
			heading: 'Карьерный путь',
			alt: 'Иван Бошкович, портрет',
			text: [
				'Родился в Подгорице, тогда входившей в состав [[СР Черногория]], [[СФР Югославия]]. Карьеру начал в родном клубе (([[ФК «Искра»]] Даниловград)). В~1999~году перешёл в (([[ФК «Сутьеска»]] Никшич)), в то время постоянного участника высшего дивизиона. Летом 2004~года уехал во Францию и присоединился к клубу [[Лиги 2]] «Анже». Зимой 2005~года вернулся в Черногорию и подписал контракт с (([[ФК «Будучност»]] Подгорица)), главным черногорским соперником «Сутьески», который тогда выступал в [[Первой лиге]] Сербии и~Черногории.',
				'Летом 2006~года лиги Сербии и Черногории разделились, и он покинул «Будучност» и уехал в Сербию играть в Суперлиге: сначала за [[ФК «Войводина»]] в сезоне 2006/07, а затем за (([[ФК «Борац»]] Чачак)) в~сезоне 2007/08.',
				'Летом 2008~года вернулся в Черногорию и подписал контракт с клубом [[Первой лиги]] [[ОФК «Грбаль»]], за который выступал три следующих сезона и в 2010~году стал лучшим бомбардиром лиги с 28~голами. В~2011~году переехал в Узбекистан и присоединился к [[«Насафу» (Карши)]], с которым выиграл [[Кубок АФК]] 2011~года и стал лучшим бомбардиром турнира с 10~голами.',
			],
			nicknames: 'Прозвища: «Boskogoal» и~«Boshdagol».',
		},
		contact: {
			heading: 'Контакты',
			transfermarkt: 'Профиль на Transfermarkt',
			instagram: 'Профиль в Instagram',
			form: {
				name: 'Имя',
				email: 'Email',
				message: 'Сообщение',
				send: 'Отправить сообщение',
				sending: 'Отправка…',
				sent: 'Спасибо. Ваше сообщение отправлено.',
				failed: 'Не удалось отправить сообщение. Попробуйте позже.',
			},
		},
		footer: { copyright: 'Иван Бошкович', privacy: 'Конфиденциальность' },
		privacy: {
			title: 'Политика конфиденциальности',
			description: 'Как сайт Ивана Бошковича обращается с персональными данными.',
			back: 'Вернуться на сайт',
			text: [
				'Этот сайт не использует аналитику, рекламу и отслеживающие файлы cookie и не загружает контент со сторонних сервисов.',
				'Сайт работает через Cloudflare. Чтобы доставлять страницы и защищать сайт от атак, Cloudflare обрабатывает технические данные, например ваш IP-адрес, и может устанавливать файл cookie, необходимый для обеспечения безопасности.',
				'Сайт ведёт neper, который отвечает за обрабатываемые на нём персональные данные; связаться с neper можно по ссылке внизу сайта.',
			],
			form: [
				'Если вы отправляете сообщение через контактную форму, ваше имя, адрес электронной почты и сообщение доставляются Ивану Бошковичу по электронной почте через почтовый сервис Cloudflare. Они используются только для ответа вам, не передаются третьим лицам и не используются в маркетинговых целях.',
				'Чтобы удалить ваше сообщение, отправьте запрос через контактную форму.',
			],
			updated: 'Последнее обновление: декабрь 2026 г.',
		},
		notFound: { title: 'Страница не найдена', text: 'Такой страницы не существует.', back: 'Вернуться на сайт' },
	},

	cnr: {
		meta: {
			title: 'Ivan Bošković | Glavni trener, FK Bunyodkor',
			description:
				'Zvanični sajt fudbalskog trenera Ivana Boškovića: trenerska karijera, priznanja, igračka karijera i kontakt.',
		},
		nav: {
			home: 'Početna',
			career: 'Trenerska karijera',
			honours: 'Priznanja',
			playing: 'Igračka karijera',
			path: 'Karijerni put',
			contact: 'Kontakt',
			menu: 'Meni',
			close: 'Zatvori',
			sections: 'Sekcije',
			pages: 'Stranice',
			language: 'Jezik',
			theme: 'Svijetla tema',
		},
		hero: {
			role: ['Glavni trener', 'FK~Bunyodkor'],
			name: ['Ivan', 'Bošković'],
			lede: [
				'Proglašen za trenera sezone u~[[Superligi Uzbekistana]] 2024.~godine.',
				'Osam godina na klupi u Uzbekistanu, na Tajlandu i~u~Crnoj~Gori.',
			],
			cta: 'Kontakt',
			last: 'Posljednja utakmica',
			locale: 'sr-Latn-ME',
			alt: 'Ivan Bošković na konferenciji za medije',
		},
		facts: [
			{ label: 'Licenca', value: 'AFC Pro', note: 'Fudbalski savez~Uzbekistana', short: 'FS Uzbekistana' },
			{ label: 'Licenca', value: 'UEFA A', note: 'Fudbalski savez Crne~Gore', short: 'FSCG' },
			{ label: 'Sezona 2024.', value: 'Trener sezone', note: 'Superliga~Uzbekistana', accent: true },
			{ label: 'Jezici', value: 'Engleski, ruski', note: 'Tajlandski i~francuski' },
		],
		career: {
			heading: 'Trenerska karijera',
			intro:
				'Od uloge igrača-trenera na Tajlandu do rada u akademiji i prvom timu u Uzbekistanu, uz period kod kuće, [[u Crnoj Gori]].',
			more: 'Kompletan pregled na Transfermarktu',
			rows: [
				{ years: 'OD 2026.', now: true, club: 'FK~Bunyodkor', role: 'Glavni~trener, Uzbekistan' },
				{ years: '2023 – 26', club: 'FK~Sogdiana', role: 'Glavni~trener, Uzbekistan' },
				{
					years: '2022',
					club: 'FK~Bunyodkor',
					roles: ['Šef omladinskog~pogona', 'glavni~trener U21', 'glavni~trener prvog~tima'],
				},
				{ years: '2020 – 21', club: 'FK~Bunyodkor~U19', role: 'Glavni~trener, Uzbekistan' },
				{ years: '2019', club: 'FK~Lampang', role: 'Pomoćni~trener, [[Druga liga Tajlanda]]' },
				{ years: '2019', club: 'FK~Iskra~U16', role: 'Glavni~trener, Crna~Gora' },
				{ years: '2018', club: 'FK~Satun~United', role: 'Pomoćni~trener, Tajland' },
				{ years: '2018', club: 'FK~Huai~Taleng', role: 'Glavni~trener i~igrač, Tajland' },
			],
		},
		photos: {
			alt: ['Pored terena tokom utakmice', 'Razgovor sa sudijom tokom utakmice', 'Na terenu pred početak utakmice'],
		},
		honours: {
			heading: 'Priznanja',
			year: '2024',
			title: 'Trener sezone',
			caption: ['[[Superliga Uzbekistana]], sa [[FK Sogdiana]].', 'Po izboru Transfermarkta i~[[championat.asia]].'],
		},
		playing: {
			heading: 'Igračka karijera',
			stats: [
				{
					number: '28',
					title: 'Golova u jednoj~sezoni',
					text: 'Rekord [[Prve crnogorske lige]], postavljen u dresu [[OFK Grblja]] 2010.~godine. Još~uvijek~važi.',
				},
				{
					number: '10',
					title: 'Golova u [[AFC kupu 2011.]]',
					text: 'Najbolji strijelac i osvajač takmičenja, sa ekipom [[Nasaf Qarshi]].',
				},
				{
					number: '2014',
					title: 'Najbolji strijelac lige i~MVP',
					text: 'Sa ekipom [[Nakhon Ratchasima]] na~Tajlandu.',
				},
			],
			clubs: [
				{ country: 'Crna~Gora', list: ['Iskra', 'Sutjeska', 'Budućnost', '[[OFK Grbalj]]'] },
				{ country: 'Srbija', list: ['Vojvodina', '[[Borac Čačak]]'] },
				{ country: 'Sjeverna~Makedonija', list: ['[[Makedonija GjP]]'] },
				{ country: 'Francuska', list: ['[[SCO Angers]]'] },
				{ country: 'Uzbekistan', list: ['[[Nasaf Qarshi]]'] },
				{
					country: 'Tajland',
					list: ['Chonburi', 'Sriracha', '[[Nakhon Ratchasima]]', '[[BEC Tero]]', 'Sisaket', 'Krabi', 'Rayong', '[[Huai Taleng]]'],
				},
			],
		},
		path: {
			heading: 'Karijerni put',
			alt: 'Ivan Bošković, portret',
			text: [
				'Rođen je u Podgorici, tada u sastavu [[SR Crne Gore]] u~[[SFR Jugoslaviji]], a prve fudbalske korake napravio je u matičnom klubu, (([[FK Iskra]] Danilovgrad)). Godine~1999. prešao je u (([[FK Sutjeska]] Nikšić)), tada stalnog člana najvišeg ranga takmičenja. Ljeto~2004. odvelo ga je u Francusku, u redove drugoligaša [[SCO Angers]]. U zimu~2005. vratio se u Crnu Goru i potpisao za (([[FK Budućnost]] Podgorica)), najvećeg crnogorskog rivala Sutjeske i tadašnjeg člana [[Prve lige]] Srbije i~Crne~Gore.',
				'Kada su se u ljeto~2006. lige Srbije i Crne Gore razdvojile, napustio je Budućnost i otišao u Superligu Srbije, gdje je igrao za [[FK Vojvodina]] u sezoni 2006/07, a zatim za (([[FK Borac]] Čačak)) u~sezoni 2007/08.',
				'U ljeto~2008. vratio se u Crnu Goru i potpisao za prvoligaša [[OFK Grbalj]]. Tu je ostao tri sezone, a 2010.~godine bio je najbolji strijelac lige sa 28~golova. Godine~2011. otišao je u Uzbekistan i pristupio ekipi [[Nasaf Qarshi]], sa kojom je osvojio [[AFC kup]] 2011. i bio najbolji strijelac takmičenja sa 10~golova.',
			],
			nicknames: 'Nadimci: „Boskogoal“ i~„Boshdagol“.',
		},
		contact: {
			heading: 'Kontakt',
			transfermarkt: 'Profil na Transfermarktu',
			instagram: 'Profil na Instagramu',
			form: {
				name: 'Ime',
				email: 'Email',
				message: 'Poruka',
				send: 'Pošalji poruku',
				sending: 'Slanje…',
				sent: 'Hvala. Poruka je poslata.',
				failed: 'Poruka nije poslata. Pokušajte ponovo kasnije.',
			},
		},
		footer: { copyright: 'Ivan Bošković', privacy: 'Politika privatnosti' },
		privacy: {
			title: 'Politika privatnosti',
			description: 'Kako sajt Ivana Boškovića postupa sa ličnim podacima.',
			back: 'Nazad na sajt',
			text: [
				'Ovaj sajt ne koristi analitiku, oglašavanje ni kolačiće za praćenje i ne učitava sadržaj sa servisa trećih strana.',
				'Sajt se isporučuje preko servisa Cloudflare. Da bi isporučio stranice i zaštitio sajt od napada, Cloudflare obrađuje tehničke podatke kao što je vaša IP adresa i može postaviti kolačić koji je neophodan iz bezbjednosnih razloga.',
				'Sajt vodi neper, koji odgovara za lične podatke koji se na njemu obrađuju; neper je dostupan preko veze u dnu sajta.',
			],
			form: [
				'Ako pošaljete poruku preko kontakt forme, vaše ime, email adresa i poruka stižu Ivanu Boškoviću putem emaila, koji šalje Cloudflare servis za email. Koriste se isključivo da bi vam se odgovorilo, ne prosljeđuju se nikome drugom i ne koriste se u marketinške svrhe.',
				'Ako želite da se vaša poruka obriše, pošaljite zahtjev preko kontakt forme.',
			],
			updated: 'Posljednja izmjena: decembar 2026.',
		},
		notFound: { title: 'Stranica nije pronađena', text: 'Ova stranica ne postoji.', back: 'Nazad na sajt' },
	},
};

/** Helpers for links between language versions. */
export const homeOf = (lang) => `${languages.find((l) => l.code === lang).prefix}/`;
export const privacyOf = (lang) => `${languages.find((l) => l.code === lang).prefix}/privacy/`;
