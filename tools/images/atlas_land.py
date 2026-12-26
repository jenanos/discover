sand = [(0, '#b98d4f'), (.25, '#cda463'), (.6, '#e2c48d'), (1, '#f8ecd2')]
gronn = [(0, '#6f9a58'), (.2, '#94aa60'), (.5, '#c7b273'), (1, '#f3ead6')]
LAND = {
 'chile': dict(iso='CHL', mid=(-71, -37), box=(-76.5, -56.2, -66, -17), farger=[(0, '#c07a45'), (.3, '#d2955c'), (.65, '#e6be8e'), (1, '#fbf1e2')], topp=5500, bg='#07121c', ramme=(90, 120, 1080, 710), dem=['chile', 'chile-v'],
   navn=[(-63.5, -36, 'Argentina', 'land'), (-65.3, -18.6, 'Bolivia', 'land'), (-73.4, -15.2, 'Peru', 'land'), (-92, -40, 'Stillehavet', 'hav')], by=(-70.65, -33.45, 'Santiago', 'v')),
 'japan': dict(iso='JPN', mid=(137, 37.5), box=(128.5, 30, 146, 45.7), farger=gronn, topp=2600, bg='#07121c',
   navn=[(127.9, 36.2, 'Sør-Korea', 'land'), (127, 40.2, 'Nord-Korea', 'land'), (133.4, 45.2, 'Russland', 'land'), (134.6, 39.6, 'Japanhavet', 'hav'), (143.6, 34.6, 'Stillehavet', 'hav')], by=(139.75, 35.68, 'Tokyo', 'h')),
 'kenya': dict(iso='KEN', mid=(37.9, .3), box=(33.8, -4.8, 42, 5.5), farger=gronn, topp=3600, bg='#07121c', ramme=(90, 90, 1080, 700),
   navn=[(39.3, 5.1, 'Etiopia', 'land'), (43.2, 2.2, 'Somalia', 'land'), (32.4, 1.6, 'Uganda', 'land'), (35.2, -3.9, 'Tanzania', 'land'), (42.3, -3.2, 'Indiahavet', 'hav')], by=(36.82, -1.29, 'Nairobi', 'o')),
 'island': dict(iso='ISL', mid=(-18.8, 64.9), box=(-24.6, 63.2, -13.4, 66.6), farger=[(0, '#5f8f6a'), (.25, '#8f9f78'), (.55, '#c3c3b3'), (1, '#ffffff')], topp=1700, bg='#07121c', ramme=(110, 150, 1040, 640), relieff=.9,
   navn=[(-26.2, 66.4, 'Danmarkstredet', 'hav'), (-13.6, 63.1, 'Atlanterhavet', 'hav')], by=(-21.9, 64.13, 'Reykjavík', 'u')),
 'mexico': dict(iso='MEX', mid=(-102, 23.8), box=(-117.3, 14.4, -86.6, 32.8), farger=sand, topp=3400, bg='#07121c', ramme=(100, 110, 1080, 680),
   navn=[(-103, 34, 'USA', 'land'), (-89.3, 14.6, 'Guatemala', 'land'), (-93.2, 24.2, 'Mexicogolfen', 'hav'), (-112, 19.5, 'Stillehavet', 'hav')], by=(-99.13, 19.43, 'Mexico by', 'o')),
 'india': dict(iso='IND', mid=(81, 22.5), box=(68, 6.7, 97.4, 35.6), farger=[(0, '#c98a4a'), (.25, '#d9a665'), (.6, '#ead0a4'), (1, '#fffaf0')], topp=5200, bg='#07121c',
   navn=[(68.2, 29.6, 'Pakistan', 'land'), (88, 33.6, 'Kina', 'land'), (83.6, 29, 'Nepal', 'land'), (96.8, 21.8, 'Myanmar', 'land'), (89.6, 20.4, 'Bangladesh', 'land'), (83.4, 8, 'Sri Lanka', 'land'), (66.5, 16, 'Arabiahavet', 'hav'), (87.5, 14, 'Bengalbukta', 'hav')], by=(77.21, 28.61, 'New Delhi', 'u')),
 'nederland': dict(iso='NLD', mid=(5.3, 52.2), box=(3.3, 50.7, 7.3, 53.6), farger=[(0, '#7fa060'), (.1, '#93ad6a'), (.4, '#c0bd80'), (1, '#e8dcb4')], topp=330, bg='#07121c', relieff=2.5,
   navn=[(4.6, 50.85, 'Belgia', 'land'), (7.5, 51.9, 'Tyskland', 'land'), (3.6, 53, 'Nordsjøen', 'hav')], by=(4.9, 52.37, 'Amsterdam', 'h')),
 'new-zealand': dict(iso='NZL', mid=(173, -41), box=(166, -47.5, 179, -34), farger=gronn, topp=2600, bg='#07121c', dem=['nz-v', 'nz-o'],
   navn=[(166.8, -39.6, 'Tasmanhavet', 'hav'), (178.4, -43.4, 'Stillehavet', 'hav')], by=(174.78, -41.29, 'Wellington', 'h')),
 'egypt': dict(iso='EGY', mid=(30.5, 26.8), box=(24.6, 21.9, 37, 31.8), farger=sand, topp=1700, bg='#07121c', ramme=(90, 105, 1080, 650),
   navn=[(23.2, 27.5, 'Libya', 'land'), (29, 21.3, 'Sudan', 'land'), (35.3, 31.4, 'Israel', 'land'), (37.2, 28.4, 'Saudi-Arabia', 'land'), (28.8, 32.3, 'Middelhavet', 'hav'), (36.6, 25, 'Rødehavet', 'hav')], by=(31.24, 30.04, 'Kairo', 'v')),
 'brasil': dict(iso='BRA', mid=(-54, -14), box=(-74, -33.8, -34.7, 5.3), farger=[(0, '#4f8a55'), (.2, '#6fa060'), (.5, '#b0b06c'), (1, '#ead9a8')], topp=1700, bg='#07121c', ramme=(90, 120, 1080, 710), dem=['brasil', 'brasil-v'],
   navn=[(-74, -10.6, 'Peru', 'land'), (-65, -17.5, 'Bolivia', 'land'), (-64.5, -31, 'Argentina', 'land'), (-73, 3.6, 'Colombia', 'land'), (-65.2, 7, 'Venezuela', 'land'), (-59.6, -23, 'Paraguay', 'land'), (-38.5, -26, 'Atlanterhavet', 'hav')], by=(-47.88, -15.79, 'Brasília', 'o')),
}
