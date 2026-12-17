// ============================================================================
// Полноценная демо-витрина MVP интернет-магазина «Азия» (г. Костанай, asiya.kz)
// Включает 6 реальных филиалов Костаная, 10 разделов каталога и 42 демо-товара
// ============================================================================

// 1. Полная проверенная база 6 действующих филиалов сети «Азия» в г. Костанай
const STORES = [
    {
        id: 1,
        code: "KSN-ZHANA-KALA",
        name: "Супермаркет «Азия» (ЖК «Жана Кала»)",
        shortName: "пр. Абая, 111 (ЖК «Жана Кала»)",
        address: "г. Костанай, пр. Абая, 111 (район ЖК «Жана Кала»)",
        sector: "ЖК «Жана Кала» / пр. Абая",
        schedule: "Ежедневно: 08:30–23:00",
        phones: "Единая справочная / iptd_aziya69@mail.ru",
        features: "Кассы самообслуживания, собственная пекарня, кондитерская, горячая кулинария, пандус",
        links: [
            { label: "2ГИС", url: "https://2gis.kz/kostanaj/firm/70000001077527232" },
            { label: "Яндекс Карты", url: "https://yandex.kz/maps/ru/org/aziya/32581048230/" }
        ],
        minOrder: 5000,
        freeDelivery: 12000,
        deliveryFee: 800
    },
    {
        id: 2,
        code: "KSN-9MKR",
        name: "ТД и супермаркет «Азия» (9-й мкр)",
        shortName: "9-й микрорайон, 6 / 6/1",
        address: "г. Костанай, 9-й микрорайон, 6 / 6/1 (пересечение с ул. Воинов-Интернационалистов)",
        sector: "9-й микрорайон / Воинов-Интернационалистов",
        schedule: "Ежедневно: 08:30–22:00 (09:00–22:00)",
        phones: "+7 (7142) 22-16-03, +7 (7142) 22-27-10",
        features: "Первый ТД сети (с 2003 г.), пекарня, большой кондитерский отдел, кулинария, пандус, парковка",
        links: [
            { label: "2ГИС", url: "https://2gis.kz/kostanaj/firm/70000001035258473" },
            { label: "Яндекс Карты", url: "https://yandex.ru/maps/org/aziya/3270303600/" }
        ],
        minOrder: 5000,
        freeDelivery: 12000,
        deliveryFee: 800
    },
    {
        id: 3,
        code: "KSN-EXPRESS-MAILINA",
        name: "Супермаркет «Азия Экспресс»",
        shortName: "ул. Б. Майлина, 21 («Азия Экспресс»)",
        address: "г. Костанай, ул. Б. Майлина, 21 (Привокзальный район)",
        sector: "Привокзальный район / ул. Б. Майлина",
        schedule: "Пн–Пт: 08:30–22:00, Сб–Вс: 08:00–22:00",
        phones: "+7 (7142) 53-52-48",
        features: "Свежая выпечка, кулинария, расширенный отдел овощей и фруктов, парковка и пандус",
        links: [
            { label: "2ГИС", url: "https://2gis.kz/kostanaj/firm/70000001038203273" },
            { label: "Яндекс Карты", url: "https://yandex.kz/maps/ru/org/aziya_ekspress/236167822755/" }
        ],
        minOrder: 5000,
        freeDelivery: 12000,
        deliveryFee: 800
    },
    {
        id: 4,
        code: "KSN-CENTER-ALTYN",
        name: "ТЦ и продуктовый отдел «Азия» (Центр)",
        shortName: "ул. Алтынсарина, 134А (Центр)",
        address: "г. Костанай, ул. Алтынсарина, 134А (угол ул. Амангельды, район Зеленого базара)",
        sector: "Центр / район Зеленого базара",
        schedule: "Ежедневно: 09:00–21:00",
        phones: "+7 (7142) 53-37-23",
        features: "Продуктовый отдел (1 этаж), кулинария, пекарня, кофе и чай с собой, торговые бутики",
        links: [
            { label: "2ГИС", url: "https://2gis.kz/kostanaj/firm/70000001037573406" },
            { label: "Яндекс Карты", url: "https://yandex.ru/maps/org/aziya/165141213261/" }
        ],
        minOrder: 5000,
        freeDelivery: 12000,
        deliveryFee: 750
    },
    {
        id: 5,
        code: "KSN-ZAPAD-CHERN",
        name: "ТД и пекарня «Азия» (мкр Западный)",
        shortName: "ул. Чернышевского, 68Б (мкр Западный)",
        address: "г. Костанай, ул. Чернышевского, 68 / 68Б (мкр Западный)",
        sector: "мкр Западный / ул. Чернышевского",
        schedule: "Ежедневно: 08:30–21:30 (09:00–20:30)",
        phones: "+7 (7142) 39-03-66",
        features: "Производственная пекарня, кондитерский и хлебобулочный отдел, кулинария, продукты",
        links: [
            { label: "2ГИС (Продукты)", url: "https://2gis.kz/kostanaj/firm/70000001036200715" },
            { label: "2ГИС (Выпечка)", url: "https://2gis.kz/kostanaj/firm/70000001036922662" },
            { label: "Яндекс Карты", url: "https://yandex.kz/maps/org/az_a/16053714008/" }
        ],
        minOrder: 5000,
        freeDelivery: 12000,
        deliveryFee: 800
    },
    {
        id: 6,
        code: "KSN-SKLAD-RABOCHAYA",
        name: "ТД и супермаркет «Азия» (район Складской)",
        shortName: "ул. Рабочая, 169А (р-н Складской)",
        address: "г. Костанай, ул. Рабочая, 169А (1 этаж)",
        sector: "район Складской / ул. Рабочая",
        schedule: "Ежедневно: 09:00–20:00",
        phones: "+7 (777) 241-62-88",
        features: "Пекарня, кондитерская, кулинария, уютная зона кафетерия для перекуса на месте",
        links: [
            { label: "2ГИС", url: "https://2gis.kz/kostanaj/firm/70000001037535110" }
        ],
        minOrder: 5000,
        freeDelivery: 12000,
        deliveryFee: 800
    }
];

// 2. Архитектура 10 категорий каталога (Собственное производство «Азия» на первых позициях)
const CATEGORIES = [
    {
        id: "all",
        name: "Все товары магазина",
        shortLabel: "Все товары",
        thumb: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80",
        ownProd: false,
        subcategories: "Полная витрина супермаркета «Азия»: собственная пекарня, кондитерская, кулинария, полуфабрикаты и свежие продукты"
    },
    {
        id: "bakery",
        name: "Собственная пекарня «Азия»",
        shortLabel: "Пекарня «Азия»",
        thumb: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80",
        ownProd: true,
        subcategories: "Фирменный формовой и подовый хлеб • Сдоба, булочки, маковые и морковные рулеты • Пирожки, самса, курники, хачапури, пицца • Круассаны"
    },
    {
        id: "confectionery",
        name: "Кондитерский цех и торты",
        shortLabel: "Торты и десерты",
        thumb: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=300&q=80",
        ownProd: true,
        subcategories: "Классические и фирменные торты • Пирожное «Мечта», эклеры, тарталетки, трайфлы, чизкейки • Торты на заказ • Восточные сладости"
    },
    {
        id: "culinary",
        name: "Домашняя кулинария",
        shortLabel: "Кулинария",
        thumb: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80",
        ownProd: true,
        subcategories: "Готовые салаты и холодные закуски • Горячие вторые блюда и гарниры • Котлеты, отбивные, запеченная рыба • Блины с начинками, сырники"
    },
    {
        id: "semifinished",
        name: "Полуфабрикаты «Азия»",
        shortLabel: "Пельмени и манты",
        thumb: "https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=300&q=80",
        ownProd: true,
        subcategories: "Пельмени, манты, вареники ручной лепки • Фарш, колбаски для жарки, маринованное мясо • Охлажденное тесто (дрожжевое, слоеное, песочное)"
    },
    {
        id: "fruits_veg",
        name: "Овощи, фрукты и зелень",
        shortLabel: "Овощи и фрукты",
        thumb: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=300&q=80",
        ownProd: false,
        subcategories: "Сезонные фрукты и ягоды • Овощи и корнеплоды • Свежая зелень, салатные миксы, грибы • Сухофрукты и орехи"
    },
    {
        id: "dairy_eggs",
        name: "Молочные продукты и яйцо",
        shortLabel: "Молоко и яйцо",
        thumb: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=300&q=80",
        ownProd: false,
        subcategories: "Молоко, сливки, масло • Кефир, сметана, творог, йогурты костанайских производителей • Сыры • Куриное яйцо С1 (АО «СПК «Тобол»)"
    },
    {
        id: "meat_gastronomy",
        name: "Мясо, птица и гастрономия",
        shortLabel: "Мясо и птица",
        thumb: "https://images.unsplash.com/photo-1603048297172-c92544798d5a?auto=format&fit=crop&w=300&q=80",
        ownProd: false,
        subcategories: "Охлажденное мясо и птица • Колбасы, сосиски, сардельки, мясные деликатесы • Рыба и морепродукты"
    },
    {
        id: "grocery_szpt",
        name: "Бакалея и СЗПТ",
        shortLabel: "Бакалея и мука",
        thumb: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=300&q=80",
        ownProd: false,
        subcategories: "Мука «Корона» Костанай, крупы, макаронные изделия • Масла, сахар, соль, специи • Консервация, соусы • Товары СПК «Тобол»"
    },
    {
        id: "tea_sweets",
        name: "Чай, кофе и сладости «Баян Сулу»",
        shortLabel: "Чай, кофе, конфеты",
        thumb: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=300&q=80",
        ownProd: false,
        subcategories: "Конфеты, шоколад и вафли ф-ки «Баян Сулу» (г. Костанай) • Чай кенийский и индийский • Кофе зерновой и растворимый • Мед и варенье"
    },
    {
        id: "drinks",
        name: "Напитки, морсы и вода",
        shortLabel: "Морсы и напитки",
        thumb: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=300&q=80",
        ownProd: false,
        subcategories: "Природная питьевая и минеральная вода • Натуральные соки, нектары, домашние морсы и компоты «Азия» • Айран и лимонады"
    },
    {
        id: "baby_kids",
        name: "Детское питание и уход",
        shortLabel: "Детские товары",
        thumb: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=300&q=80",
        ownProd: false,
        subcategories: "Детские фруктовые и мясные пюре • Молочные и безмолочные каши • Детские творожки и соки • Подгузники и гипоаллергенные салфетки"
    },
    {
        id: "pets",
        name: "Зоотовары для кошек и собак",
        shortLabel: "Зоотовары",
        thumb: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=300&q=80",
        ownProd: false,
        subcategories: "Влажные и сухие корма для кошек • Корма и лакомства для собак • Древесные и комкующиеся наполнители"
    },
    {
        id: "home_holiday",
        name: "Бытовая химия, гигиена и праздник",
        shortLabel: "Дом и гигиена",
        thumb: "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=300&q=80",
        ownProd: false,
        subcategories: "Стирка, мытье посуды и уборка • Бумажная продукция и личная гигиена • Праздничные свечи для торта, фольга и упаковка"
    }
];

function makeStoreInventory(basePrice, oldPrice, baseStock, isWeighted) {
    const mult = [1.0, 1.15, 0.85, 0.9, 1.05, 0.75];
    const result = {};
    for (let storeId = 1; storeId <= 6; storeId++) {
        const rawStock = baseStock * mult[storeId - 1];
        result[storeId] = {
            price: basePrice,
            oldPrice: oldPrice || null,
            stock: isWeighted ? Number(rawStock.toFixed(1)) : Math.max(5, Math.round(rawStock))
        };
    }
    return result;
}

// 3. ПОЛНЫЙ ДЕМО-КАТАЛОГ (40+ реалистичных товаров с качественными фото)
const PRODUCTS = [
    // --- КАТЕГОРИЯ 1: СОБСТВЕННАЯ ПЕКАРНЯ «АЗИЯ» ---
    {
        id: 201,
        sku: "4870101",
        name: "Фирменный формовой хлеб «Азия» горячий из печи, 600 г",
        category: "bakery",
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: true,
        avgPieceNote: "Визитная карточка пекарни «Азия» • Хрустящая корочка и ароматный мякиш по немецкой технологии",
        kcal: "242 ккал / 100 г • Б: 7.8 г, Ж: 1.2 г, У: 49.5 г",
        inventory: makeStoreInventory(195, null, 95, false)
    },
    {
        id: 202,
        sku: "2200412",
        name: "Рулет сдобный маковый домашний (Пекарня «Азия», весовой)",
        category: "bakery",
        image: "https://images.unsplash.com/photo-1608198093002-ad4e005484ec?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: true,
        defaultStepGrams: 500,
        allowedSteps: [100, 500, 1000],
        avgPieceNote: "Много сочной маковой начинки и мягкое сдобное тесто • Выпекается несколько раз в день",
        kcal: "325 ккал / 100 г • Б: 7.4 г, Ж: 11.2 г, У: 48.0 г",
        inventory: makeStoreInventory(1890, 2150, 16.5, true)
    },
    {
        id: 209,
        sku: "2200418",
        name: "Рулет фирменный морковный с орехами и корицей (весовой)",
        category: "bakery",
        image: "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: true,
        isNovelty: true,
        defaultStepGrams: 500,
        allowedSteps: [100, 500, 1000],
        avgPieceNote: "Фирменный рецепт пекарни «Азия» • Пряный, сочный и нежный рулет к чаю",
        kcal: "298 ккал / 100 г • Б: 6.1 г, Ж: 10.5 г, У: 44.2 г",
        inventory: makeStoreInventory(1950, 2250, 12.0, true)
    },
    {
        id: 210,
        sku: "4870112",
        name: "Хлеб подовый ремесленный на закваске с семенами льна, 500 г",
        category: "bakery",
        image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: true,
        avgPieceNote: "Европейская рецептура технологов из Германии • Длительная ферментация",
        kcal: "235 ккал / 100 г • Б: 8.5 г, Ж: 3.1 г, У: 43.0 г",
        inventory: makeStoreInventory(360, 420, 40, false)
    },
    {
        id: 211,
        sku: "4870125",
        name: "Самса слоеная с рубленой говядиной и луком горячая, 150 г",
        category: "bakery",
        image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: true,
        avgPieceNote: "Сытная горячая выпечка • Отборная охлажденная говядина и кунжут",
        kcal: "290 ккал / 100 г • Б: 11.8 г, Ж: 15.4 г, У: 26.0 г",
        inventory: makeStoreInventory(390, null, 65, false)
    },
    {
        id: 212,
        sku: "4870130",
        name: "Хачапури по-аджарски с тягучим сыром сулугуни (Пекарня «Азия»)",
        category: "bakery",
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: true,
        avgPieceNote: "Горячая сытная выпечка из печи • Упаковывается в термопакет",
        kcal: "285 ккал / 100 г • Б: 12.5 г, Ж: 13.0 г, У: 29.5 г",
        inventory: makeStoreInventory(680, 780, 32, false)
    },
    {
        id: 213,
        sku: "4870142",
        name: "Круассан сливочный слоеный на натуральном масле, 95 г",
        category: "bakery",
        image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: true,
        avgPieceNote: "Воздушное слоеное тесто 27 слоев • Идеально к утреннему кофе",
        kcal: "380 ккал / 100 г • Б: 7.2 г, Ж: 21.0 г, У: 41.0 г",
        inventory: makeStoreInventory(350, null, 50, false)
    },

    // --- КАТЕГОРИЯ 2: КОНДИТЕРСКИЙ ЦЕХ И ТОРТЫ ---
    {
        id: 203,
        sku: "4870205",
        name: "Легендарное пирожное «Мечта» (Кондитерский цех «Азия»), уп. 2 шт",
        category: "confectionery",
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: true,
        avgPieceNote: "Любимое костанайцами фирменное пирожное • Нежный крем и воздушный бисквит",
        kcal: "340 ккал / 100 г • Б: 4.8 г, Ж: 16.5 г, У: 43.2 г",
        inventory: makeStoreInventory(980, 1150, 48, false)
    },
    {
        id: 204,
        sku: "2200618",
        name: "Торт фирменный «Медовый домашний» (Кондитерская «Азия», весовой)",
        category: "confectionery",
        image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: true,
        defaultStepGrams: 1000,
        allowedSteps: [500, 1000],
        avgPieceNote: "Тонкие медовые коржи на натуральном цветочном меде и домашний сметанный крем",
        kcal: "365 ккал / 100 г • Б: 5.5 г, Ж: 17.8 г, У: 46.0 г",
        inventory: makeStoreInventory(3690, 4100, 14.0, true)
    },
    {
        id: 214,
        sku: "2200625",
        name: "Торт «Красный бархат» с крем-чизом и свежей ягодой (весовой)",
        category: "confectionery",
        image: "https://images.unsplash.com/photo-1586788680434-30d324b2d46f?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: true,
        defaultStepGrams: 1000,
        allowedSteps: [500, 1000],
        avgPieceNote: "Праздничный торт в наличии • Нежный сливочно-сырный крем",
        kcal: "352 ккал / 100 г • Б: 5.9 г, Ж: 18.2 г, У: 41.0 г",
        inventory: makeStoreInventory(4290, 4790, 10.5, true)
    },
    {
        id: 215,
        sku: "4870219",
        name: "Трайфл десерт «Фисташка-Малина» в стаканчике, 220 г",
        category: "confectionery",
        image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: true,
        isNovelty: true,
        avgPieceNote: "Ежемесячная новинка кондитерского цеха «Азия» • Натуральная фисташковая паста",
        kcal: "295 ккал / 100 г • Б: 5.2 г, Ж: 15.0 г, У: 34.8 г",
        inventory: makeStoreInventory(1190, 1390, 30, false)
    },
    {
        id: 216,
        sku: "4870224",
        name: "Эклеры заварные со сливочным кремом и глазурью, уп. 4 шт",
        category: "confectionery",
        image: "https://images.unsplash.com/photo-1612203985729-70726954388c?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: true,
        avgPieceNote: "Классические заварные пирожные собственного производства",
        kcal: "330 ккал / 100 г • Б: 6.0 г, Ж: 18.5 г, У: 35.0 г",
        inventory: makeStoreInventory(1250, null, 36, false)
    },
    {
        id: 217,
        sku: "2200640",
        name: "Пахлава восточная медовая с грецким орехом (весовая)",
        category: "confectionery",
        image: "https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: true,
        defaultStepGrams: 500,
        allowedSteps: [100, 500, 1000],
        avgPieceNote: "Восточные сладости собственного производства • Ручная работа",
        kcal: "415 ккал / 100 г • Б: 7.8 г, Ж: 22.4 г, У: 46.5 г",
        inventory: makeStoreInventory(3490, 3890, 9.0, true)
    },

    // --- КАТЕГОРИЯ 3: ДОМАШНЯЯ КУЛИНАРИЯ ---
    {
        id: 104,
        sku: "2200512",
        name: "Салат «Цезарь с куриным филе и пармезаном» (Кулинария «Азия»)",
        category: "culinary",
        image: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: true,
        defaultStepGrams: 100,
        allowedSteps: [100, 500, 1000],
        avgPieceNote: "Готовим небольшими партиями в течение дня • Запеченная грудка, черри и фирменный соус",
        kcal: "195 ккал / 100 г • Б: 11.4 г, Ж: 12.0 г, У: 9.8 г",
        inventory: makeStoreInventory(2990, 3400, 9.5, true)
    },
    {
        id: 218,
        sku: "2200519",
        name: "Салат «Сельдь под шубой» домашний слоеный (Кулинария «Азия»)",
        category: "culinary",
        image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: true,
        defaultStepGrams: 500,
        allowedSteps: [100, 500, 1000],
        avgPieceNote: "Филе слабосоленой сельди и отварные фермерские овощи • Хит продаж",
        kcal: "185 ккал / 100 г • Б: 5.8 г, Ж: 13.5 г, У: 10.2 г",
        inventory: makeStoreInventory(2190, 2490, 12.5, true)
    },
    {
        id: 219,
        sku: "2200530",
        name: "Котлеты домашние говяжьи запеченные (Горячая кулинария «Азия»)",
        category: "culinary",
        image: "https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: true,
        defaultStepGrams: 500,
        allowedSteps: [100, 500, 1000],
        avgPieceNote: "Ужин готов за 5 минут! Из охлажденной фермерской говядины без сои",
        kcal: "245 ккал / 100 г • Б: 16.5 г, Ж: 16.0 г, У: 8.5 г",
        inventory: makeStoreInventory(3590, null, 8.5, true)
    },
    {
        id: 220,
        sku: "2200544",
        name: "Филе судака запеченное под сырно-томатной шапочкой (весовое)",
        category: "culinary",
        image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: true,
        isNovelty: true,
        defaultStepGrams: 500,
        allowedSteps: [100, 500, 1000],
        avgPieceNote: "Новинка кулинарного цеха «Азия» • Нежное филе без костей",
        kcal: "172 ккал / 100 г • Б: 18.2 г, Ж: 9.4 г, У: 3.5 г",
        inventory: makeStoreInventory(4490, 4990, 6.5, true)
    },
    {
        id: 221,
        sku: "2200560",
        name: "Блинчики домашние кружевные с фермерским творогом (весовые)",
        category: "culinary",
        image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: true,
        defaultStepGrams: 500,
        allowedSteps: [100, 500, 1000],
        avgPieceNote: "Готовые завтраки из кулинарии «Азия» • Остается только разогреть",
        kcal: "220 ккал / 100 г • Б: 8.9 г, Ж: 7.5 г, У: 29.0 г",
        inventory: makeStoreInventory(2390, 2690, 11.0, true)
    },
    {
        id: 222,
        sku: "2200575",
        name: "Плов праздничный по-ташкентски с говядиной и нутом (весовой)",
        category: "culinary",
        image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: true,
        defaultStepGrams: 500,
        allowedSteps: [100, 500, 1000],
        avgPieceNote: "Горячее второе блюдо • Рассыпчатый рис Лазер и сочная мякоть говядины",
        kcal: "238 ккал / 100 г • Б: 10.2 г, Ж: 11.8 г, У: 24.5 г",
        inventory: makeStoreInventory(2590, null, 14.0, true)
    },

    // --- КАТЕГОРИЯ 4: ПОЛУФАБРИКАТЫ СОБСТВЕННОГО ПРОИЗВОДСТВА ---
    {
        id: 205,
        sku: "2200740",
        name: "Пельмени домашние ручной лепки из отборной говядины (весовые)",
        category: "semifinished",
        image: "https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: true,
        defaultStepGrams: 500,
        allowedSteps: [500, 1000],
        avgPieceNote: "Тонкое эластичное тесто из костанайской муки и 100% фермерская говядина",
        kcal: "275 ккал / 100 г • Б: 12.8 г, Ж: 13.5 г, У: 25.4 г",
        inventory: makeStoreInventory(2690, 2990, 26.0, true)
    },
    {
        id: 223,
        sku: "2200748",
        name: "Манты ручной лепки с рубленой говядиной и сладкой тыквой (весовые)",
        category: "semifinished",
        image: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: true,
        defaultStepGrams: 500,
        allowedSteps: [500, 1000],
        avgPieceNote: "Сочная рубленая начинка • Шоковая заморозка, отдельный термопакет",
        kcal: "248 ккал / 100 г • Б: 11.2 г, Ж: 12.0 г, У: 23.8 г",
        inventory: makeStoreInventory(2890, 3250, 20.0, true)
    },
    {
        id: 224,
        sku: "2200755",
        name: "Вареники домашние с картофелем и золотистым жареным луком (весовые)",
        category: "semifinished",
        image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: true,
        defaultStepGrams: 500,
        allowedSteps: [500, 1000],
        avgPieceNote: "Ручная лепка цеха полуфабрикатов «Азия»",
        kcal: "210 ккал / 100 г • Б: 5.4 г, Ж: 6.2 г, У: 33.5 г",
        inventory: makeStoreInventory(1590, 1850, 22.0, true)
    },
    {
        id: 225,
        sku: "4870760",
        name: "Тесто слоеное дрожжевое охлажденное «Пекарня Азия», уп. 500 г",
        category: "semifinished",
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: true,
        avgPieceNote: "Фирменное тесто нашей пекарни для быстрой домашней выпечки",
        kcal: "338 ккал / 100 г • Б: 7.1 г, Ж: 17.5 г, У: 38.0 г",
        inventory: makeStoreInventory(620, null, 45, false)
    },

    // --- КАТЕГОРИЯ 5: СВЕЖИЕ ОВОЩИ, ФРУКТЫ И ЗЕЛЕНЬ ---
    {
        id: 101,
        sku: "2200145",
        name: "Яблоки Апорт Казахстан отборные крупные (весовые)",
        category: "fruits_veg",
        image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: false,
        defaultStepGrams: 500,
        allowedSteps: [100, 500, 1000],
        avgPieceNote: "1 плод ≈ 180–220 г • Ароматные сладкие яблоки, ручной отбор сборщиком",
        kcal: "47 ккал / 100 г • Б: 0.4 г, Ж: 0.4 г, У: 9.8 г",
        featured: true,
        inventory: makeStoreInventory(890, 1090, 64.5, true)
    },
    {
        id: 226,
        sku: "2200160",
        name: "Томаты розовые тепличные сладкие на ветке (весовые)",
        category: "fruits_veg",
        image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: false,
        defaultStepGrams: 500,
        allowedSteps: [100, 500, 1000],
        avgPieceNote: "Мясистые салатные томаты • Бережная упаковка сверху пакета",
        kcal: "20 ккал / 100 г • Б: 0.9 г, Ж: 0.2 г, У: 3.9 г",
        inventory: makeStoreInventory(1290, 1550, 38.0, true)
    },
    {
        id: 227,
        sku: "2200175",
        name: "Картофель костанайский отборный крупный (СЗПТ, весовой)",
        category: "fruits_veg",
        image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: false,
        isSzpt: true,
        defaultStepGrams: 1000,
        allowedSteps: [500, 1000],
        avgPieceNote: "Фермерские хозяйства Костанайской области • Социально значимый продукт",
        kcal: "77 ккал / 100 г • Б: 2.0 г, Ж: 0.4 г, У: 16.3 г",
        inventory: makeStoreInventory(210, 260, 180.0, true)
    },
    {
        id: 228,
        sku: "2200188",
        name: "Бананы Эквадор спелые отборные (весовые)",
        category: "fruits_veg",
        image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: false,
        defaultStepGrams: 500,
        allowedSteps: [100, 500, 1000],
        avgPieceNote: "Связка 4–5 шт ≈ 800–1000 г",
        kcal: "89 ккал / 100 г • Б: 1.5 г, Ж: 0.5 г, У: 21.0 г",
        inventory: makeStoreInventory(950, 1120, 54.0, true)
    },

    // --- КАТЕГОРИЯ 6: МОЛОЧНЫЕ ПРОДУКТЫ, СЫРЫ И ЯЙЦО ---
    {
        id: 206,
        sku: "4870330",
        name: "Яйцо куриное С1 (10 шт) — Социально значимый товар (АО «СПК «Тобол»)",
        category: "dairy_eggs",
        image: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: false,
        isSzpt: true,
        avgPieceNote: "Социально ответственная цена в партнерстве с АО «СПК «Тобол» г. Костанай",
        kcal: "157 ккал / 100 г • Б: 12.7 г, Ж: 11.5 г, У: 0.7 г",
        inventory: makeStoreInventory(450, 540, 180, false)
    },
    {
        id: 103,
        sku: "4870012",
        name: "Молоко «ДЕП» 3.2% пастеризованное (г. Костанай), 900 мл",
        category: "dairy_eggs",
        image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: false,
        avgPieceNote: "Местный производитель: ТОО «ДЕП», г. Костанай • Утренняя поставка",
        kcal: "60 ккал / 100 г • Б: 2.9 г, Ж: 3.2 г, У: 4.7 г",
        inventory: makeStoreInventory(545, 620, 140, false)
    },
    {
        id: 229,
        sku: "4870025",
        name: "Сметана «ДЕП» 20% густая натуральная (г. Костанай), стакан 400 г",
        category: "dairy_eggs",
        image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: false,
        avgPieceNote: "Натуральные костанайские сливки и закваска • Сборка с контролем даты",
        kcal: "204 ккал / 100 г • Б: 2.5 г, Ж: 20.0 г, У: 3.4 г",
        inventory: makeStoreInventory(720, 810, 85, false)
    },
    {
        id: 230,
        sku: "2200350",
        name: "Сыр «Российский» сливочный полутвердый 50% (весовой)",
        category: "dairy_eggs",
        image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: false,
        defaultStepGrams: 100,
        allowedSteps: [100, 500, 1000],
        avgPieceNote: "Нарезка/фасовка от 100 г • Нежный сливочный вкус",
        kcal: "364 ккал / 100 г • Б: 23.2 г, Ж: 29.5 г, У: 0.0 г",
        inventory: makeStoreInventory(4690, 5200, 15.0, true)
    },
    {
        id: 231,
        sku: "4870040",
        name: "Творог рассыпчатый 5% фермерский (Костанай), 350 г (СЗПТ)",
        category: "dairy_eggs",
        image: "https://images.unsplash.com/photo-1559561853-08451507cbe7?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: false,
        isSzpt: true,
        avgPieceNote: "Социально значимый молочный продукт • Высокое содержание кальция",
        kcal: "121 ккал / 100 г • Б: 17.2 г, Ж: 5.0 г, У: 1.8 г",
        inventory: makeStoreInventory(640, 730, 68, false)
    },

    // --- КАТЕГОРИЯ 7: МЯСО, ПТИЦА И ГАСТРОНОМИЯ ---
    {
        id: 102,
        sku: "2200289",
        name: "Мякоть говядины охлажденная фермерская (Костанайская обл., весовая)",
        category: "meat_gastronomy",
        image: "https://images.unsplash.com/photo-1603048297172-c92544798d5a?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: false,
        defaultStepGrams: 500,
        allowedSteps: [100, 500, 1000],
        avgPieceNote: "Охлажденный отруб без кости • Упаковка отдельно от готовых продуктов",
        kcal: "187 ккал / 100 г • Б: 18.9 г, Ж: 12.4 г, У: 0.0 г",
        inventory: makeStoreInventory(3890, 4250, 21.0, true)
    },
    {
        id: 232,
        sku: "2200295",
        name: "Филе цыпленка-бройлера охлажденное на подложке (весовое)",
        category: "meat_gastronomy",
        image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: false,
        defaultStepGrams: 500,
        allowedSteps: [500, 1000],
        avgPieceNote: "Диетическое охлажденное куриное филе • Ежедневная поставка",
        kcal: "113 ккал / 100 г • Б: 23.6 г, Ж: 1.9 г, У: 0.4 г",
        inventory: makeStoreInventory(2490, 2790, 28.5, true)
    },
    {
        id: 233,
        sku: "2200310",
        name: "Казы деликатесный конский варено-копченый (весовой)",
        category: "meat_gastronomy",
        image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=80",
        unitType: "weighted",
        isOwnProduction: false,
        defaultStepGrams: 500,
        allowedSteps: [100, 500, 1000],
        avgPieceNote: "Национальный мясной деликатес к праздничному дастархану",
        kcal: "385 ккал / 100 г • Б: 19.5 г, Ж: 34.0 г, У: 0.0 г",
        inventory: makeStoreInventory(6490, 6990, 9.5, true)
    },

    // --- КАТЕГОРИЯ 8: БАКАЛЕЯ И СОЦ. ЗНАЧИМЫЕ ТОВАРЫ ---
    {
        id: 106,
        sku: "4870098",
        name: "Мука пшеничная «Корона» высший сорт (г. Костанай), пакет 2 кг",
        category: "grocery_szpt",
        image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: false,
        isSzpt: true,
        avgPieceNote: "Знаменитая костанайская мука для идеальной выпечки",
        kcal: "334 ккал / 100 г • Б: 10.3 г, Ж: 1.1 г, У: 70.6 г",
        inventory: makeStoreInventory(790, 920, 95, false)
    },
    {
        id: 234,
        sku: "4870105",
        name: "Масло подсолнечное рафинированное высшего сорта, 1 л (СЗПТ)",
        category: "grocery_szpt",
        image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: false,
        isSzpt: true,
        avgPieceNote: "Социально значимый товар первой необходимости",
        kcal: "899 ккал / 100 г • Б: 0.0 г, Ж: 99.9 г, У: 0.0 г",
        inventory: makeStoreInventory(740, 860, 110, false)
    },
    {
        id: 235,
        sku: "4870118",
        name: "Макаронные изделия «Султан» из твердых сортов пшеницы, 400 г",
        category: "grocery_szpt",
        image: "https://images.unsplash.com/photo-1551462147-ff29053bfc14?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: false,
        avgPieceNote: "Казахстанская твердая пшеница дурум",
        kcal: "344 ккал / 100 г • Б: 10.4 г, Ж: 1.1 г, У: 71.5 г",
        inventory: makeStoreInventory(365, 420, 130, false)
    },
    {
        id: 236,
        sku: "4870155",
        name: "Чай черный кенийский гранулированный крепкий, пачка 250 г",
        category: "grocery_szpt",
        image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: false,
        avgPieceNote: "Насыщенный настой для традиционного чаепития со сдобой «Азия»",
        kcal: "3 ккал / 100 мл",
        inventory: makeStoreInventory(1390, 1650, 75, false)
    },

    // --- КАТЕГОРИЯ 9: НАПИТКИ И ВОДА ---
    {
        id: 207,
        sku: "4870815",
        name: "Морс клюквенный натуральный (Собственный цех «Азия»), 1 л",
        category: "drinks",
        image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: true,
        avgPieceNote: "Сварен в кулинарном цехе «Азия» из натуральной клюквы без консервантов",
        kcal: "42 ккал / 100 мл • Витамин C",
        inventory: makeStoreInventory(690, 790, 42, false)
    },
    {
        id: 237,
        sku: "4870822",
        name: "Компот домашний из сухофруктов и кураги («Азия»), бутылка 1 л",
        category: "drinks",
        image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: true,
        avgPieceNote: "Натуральный домашний напиток собственного производства",
        kcal: "54 ккал / 100 мл",
        inventory: makeStoreInventory(650, null, 38, false)
    },
    {
        id: 238,
        sku: "4870850",
        name: "Вода минеральная лечебно-столовая «Сарыагаш» газированная, 1.5 л",
        category: "drinks",
        image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: false,
        avgPieceNote: "Природная минеральная вода Казахстана",
        kcal: "0 ккал / 100 мл",
        inventory: makeStoreInventory(295, 340, 160, false)
    },

    // --- КАТЕГОРИЯ 10: ТОВАРЫ ДЛЯ ДОМА И ПРАЗДНИКА ---
    {
        id: 208,
        sku: "4870990",
        name: "Набор праздничных свечей для торта + открытка «С Днем Рождения!»",
        category: "home_holiday",
        image: "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: false,
        avgPieceNote: "Товары для праздника • Добавьте к заказу фирменного торта «Азия»",
        kcal: "Праздничная атрибутика",
        inventory: makeStoreInventory(650, null, 55, false)
    },
    {
        id: 239,
        sku: "4870994",
        name: "Гель для стирки гипоаллергенный концентрат, 1.5 л (40 стирок)",
        category: "home_holiday",
        image: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: false,
        avgPieceNote: "Бытовая химия • Упаковывается строго отдельно от пищевых продуктов",
        kcal: "Непищевой товар",
        inventory: makeStoreInventory(2990, 3590, 28, false)
    },
    {
        id: 240,
        sku: "4870998",
        name: "Салфетки бумажные сервировочные праздничные трехслойные, уп. 40 шт",
        category: "home_holiday",
        image: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=700&q=80",
        unitType: "piece",
        isOwnProduction: false,
        avgPieceNote: "Для сервировки праздничного стола",
        kcal: "Товары для дома",
        inventory: makeStoreInventory(490, 580, 75, false)
    }
];

// 4. Глобальное состояние приложения
const state = {
    currentStoreId: 1,
    fulfillmentMode: "delivery",
    selectedCategory: "all",
    quickFilter: "all",
    selectedSteps: {},
    cart: {
        201: { quantity: 2, stepGrams: null },
        203: { quantity: 1, stepGrams: null },
        101: { quantity: 1.0, stepGrams: 500 },
        104: { quantity: 0.5, stepGrams: 100 },
        206: { quantity: 1, stepGrams: null }
    },
    user: {
        phone: "+7 (777) 241-55-89",
        name: "Алия Сарсенова",
        email: "aliya.sarsenova@mail.kz",
        birthDate: "1992-05-14",
        cardNumber: "2900 4510 8821 4",
        bonusBalance: 1450,
        monthlySpend: 34800,
        favoriteCategory: "bakery",
        useBonuses: false,
        promoCode: "",
        paymentMethod: "kaspi_pay",
        address: "пр. Абая, д. 115, кв. 42",
        deliverySlot: "Сегодня, 11:30–12:30",
        weightPolicy: "call_me",
        isAuthenticated: true,
        otpStep: false,
        otpGeneratedCode: "4829",
        profileTab: "overview",
        ordersFilter: "all",
        showFullBarcode: false,
        notifications: {
            whatsappStatus: true,
            hotBreadPush: true,
            ecoPackaging: false
        },
        savedAddresses: [
            {
                id: "addr-1",
                label: "Дом (ЖК «Жана Кала»)",
                street: "пр. Абая, д. 115, кв. 42",
                entrance: "2",
                floor: "5",
                intercom: "42#",
                storeId: 1,
                comment: "Позвонить за 10 минут до приезда",
                isDefault: true
            },
            {
                id: "addr-2",
                label: "Офис (Центр)",
                street: "ул. Алтынсарина, д. 134, оф. 204",
                entrance: "1",
                floor: "2",
                intercom: "Вахта",
                storeId: 4,
                comment: "Оставить на ресепшене",
                isDefault: false
            },
            {
                id: "addr-3",
                label: "Родителям (9-й мкр)",
                street: "9-й микрорайон, д. 6, кв. 18",
                entrance: "1",
                floor: "3",
                intercom: "18К",
                storeId: 2,
                comment: "Домофон работает",
                isDefault: false
            }
        ],
        bonusHistory: [
            {
                id: "BH-104",
                date: "07.11.2026, 09:40",
                title: "Списание бонусов по заказу #AZ-20261107-0481",
                branch: "пр. Абая, 111",
                amount: -200,
                type: "spend"
            },
            {
                id: "BH-103",
                date: "04.11.2026, 18:22",
                title: "Кешбэк 5% + 10% Любимая категория «Пекарня» (#AZ-20261104-0319)",
                branch: "пр. Абая, 111",
                amount: 480,
                type: "earn"
            },
            {
                id: "BH-102",
                date: "01.11.2026, 13:10",
                title: "Покупка на кассе самообслуживания (КСО №2)",
                branch: "пр. Абая, 111",
                amount: 320,
                type: "earn"
            },
            {
                id: "BH-101",
                date: "25.10.2026, 19:05",
                title: "Покупка на кассе супермаркета (ТД «Азия» Центр)",
                branch: "ул. Алтынсарина, 134А",
                amount: 350,
                type: "earn"
            },
            {
                id: "BH-100",
                date: "15.10.2026, 10:00",
                title: "Приветственные бонусы при регистрации в «Азия Клуб»",
                branch: "asiya.kz",
                amount: 500,
                type: "gift"
            }
        ],
        orderRatings: {
            "AZ-20261107-0481": 5
        }
    },
    lastConfirmedOrderMessage: null,
    lastConfirmedOrderId: null,
    favorites: { 201: true, 203: true, 101: true },
    serverConnected: false,
    adminTab: "products",
    adminCategoryFilter: "all",
    adminSearchQuery: "",
    applyAllStoresInAdmin: true,
    cakeOrders: [
        {
            id: "CAKE-2026-305",
            createdAt: "07.11.2026, 10:15",
            event: "Юбилей",
            filling: "Сливочно-ягодный бисквит (клубника/малина)",
            weightKg: 2.5,
            storeId: 1,
            storeName: "Супермаркет «Азия» (ЖК «Жана Кала»)",
            customerName: "Марат Жумабаев",
            customerPhone: "+7 (777) 512-90-14",
            notes: "Надпись «С Юбилеем 55 лет!», украсить свежей голубикой и малиной",
            status: "В работе у кондитера"
        }
    ],
    orders: [
        {
            id: "AZ-20261107-0481",
            createdAt: "07.11.2026, 09:40",
            storeId: 1,
            fulfillment: "delivery",
            address: "г. Костанай, пр. Абая, 115, кв. 42 (хаб: пр. Абая, 111)",
            status: "picking",
            paymentMethod: "Kaspi QR / Удаленный счет в Kaspi.kz",
            bonusSpent: 200,
            deliveryFee: 0,
            items: [
                {
                    productId: 201,
                    sku: "4870101",
                    name: "Фирменный формовой хлеб «Азия» горячий из печи",
                    unitType: "piece",
                    unitPrice: 195,
                    orderedQty: 2,
                    actualQty: 2
                },
                {
                    productId: 101,
                    sku: "2200145",
                    name: "Яблоки Апорт Казахстан отборные (весовые)",
                    unitType: "weighted",
                    unitPrice: 890,
                    orderedQty: 1.0,
                    actualQty: 1.045
                },
                {
                    productId: 104,
                    sku: "2200512",
                    name: "Салат «Цезарь с куриным филе» (Кулинария «Азия»)",
                    unitType: "weighted",
                    unitPrice: 2990,
                    orderedQty: 0.5,
                    actualQty: 0.515
                }
            ]
        }
    ]
};

PRODUCTS.forEach((p) => {
    if (p.unitType === "weighted") {
        state.selectedSteps[p.id] = p.defaultStepGrams || 500;
    }
});

function formatKZT(num) {
    return Math.round(num).toLocaleString("ru-RU") + " ₸";
}

function formatWeight(kg) {
    const grams = Math.round(kg * 1000);
    if (grams < 1000) return `${grams} г`;
    return `${(grams / 1000).toFixed(grams % 1000 === 0 ? 0 : 2)} кг`;
}

function getCurrentStore() {
    return STORES.find((s) => s.id === Number(state.currentStoreId)) || STORES[0];
}

function showServerToast(message) {
    const toast = document.getElementById("serverToast");
    if (!toast) return;
    toast.textContent = message;
    toast.style.display = "block";
    clearTimeout(window.__asiyaToastTimer);
    window.__asiyaToastTimer = setTimeout(() => {
        toast.style.display = "none";
    }, 3500);
}

async function syncWithServer() {
    try {
        const res = await fetch("/api/bootstrap", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.categories) && data.categories.length > 0) {
            CATEGORIES.length = 0;
            data.categories.forEach((c) => CATEGORIES.push(c));
        }
        if (Array.isArray(data.products) && data.products.length > 0) {
            PRODUCTS.length = 0;
            data.products.forEach((p) => {
                PRODUCTS.push(p);
                if (p.unitType === "weighted" && !state.selectedSteps[p.id]) {
                    state.selectedSteps[p.id] = p.defaultStepGrams || 500;
                }
            });
        }
        if (Array.isArray(data.orders)) {
            state.orders = data.orders;
        }
        if (Array.isArray(data.cakeOrders)) {
            state.cakeOrders = data.cakeOrders;
        }
        state.serverConnected = true;
        renderCategories();
        renderFeaturedWeightedCard();
        renderCatalog();
        updateHeaderSummary();
        renderPickerView();
        renderAdminPanel();
        renderProfileModalBody();
    } catch (e) {
        state.serverConnected = false;
    }
}

function initApp() {
    renderStoreSelectors();
    renderHeroStoreBox();
    renderCategories();
    renderFeaturedWeightedCard();
    renderCatalog();
    renderProductionShowcase();
    renderBanquetSets();
    renderStoresDirectory();
    updateCakeCalculator();
    calculateDeliveryZone();
    updateHeaderSummary();
    renderPickerView();
    renderAdminPanel();
    renderProfileModalBody();
    syncWithServer();
}

function renderStoreSelectors() {
    const topSelect = document.getElementById("storeSelect");
    topSelect.innerHTML = STORES.map(
        (s) => `<option value="${s.id}" ${s.id === state.currentStoreId ? "selected" : ""}>${s.shortName} (${s.schedule.replace("Ежедневно: ", "")})</option>`
    ).join("");

    const cakeSelect = document.getElementById("cakeStoreSelect");
    if (cakeSelect) {
        cakeSelect.innerHTML = STORES.map(
            (s) => `<option value="${s.id}" ${s.id === state.currentStoreId ? "selected" : ""}>${s.name} — ${s.shortName}</option>`
        ).join("");
    }
}

function changeStore(storeId) {
    state.currentStoreId = Number(storeId);
    renderStoreSelectors();
    renderHeroStoreBox();
    renderFeaturedWeightedCard();
    renderCatalog();
    renderProductionShowcase();
    renderBanquetSets();
    renderStoresDirectory();
    updateHeaderSummary();
    renderPickerView();
    renderAdminPanel();
}

function setFulfillmentMode(mode) {
    state.fulfillmentMode = mode;
    document.getElementById("modeDeliveryBtn").classList.toggle("active", mode === "delivery");
    document.getElementById("modePickupBtn").classList.toggle("active", mode === "pickup");
    renderHeroStoreBox();
    updateHeaderSummary();
}

function setQuickFilter(filterCode) {
    state.quickFilter = filterCode;
    document.querySelectorAll("#quickChipsContainer .quick-chip-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-filter") === filterCode);
    });
    switchPage("catalog");
    renderCatalog();
}

function switchPage(pageId) {
    document.querySelectorAll(".page-section").forEach((sec) => {
        sec.classList.toggle("active", sec.id === `page-${pageId}`);
    });
    document.querySelectorAll(".nav-tab-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-page") === pageId);
    });
    document.querySelectorAll(".mobile-nav-item[data-mob-page]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-mob-page") === pageId);
    });
    if (pageId === "picker") renderPickerView();
    if (pageId === "stores") renderStoresDirectory();
    if (pageId === "production") renderProductionShowcase();
    if (pageId === "admin") renderAdminPanel();
    if (pageId === "profile") renderProfileModalBody();
    if (pageId === "delivery") calculateDeliveryZone();
}

function renderHeroStoreBox() {
    const store = getCurrentStore();
    const box = document.getElementById("heroStoreInfoBox");
    box.innerHTML = `
        <div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <span style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.05em; color:var(--brand); background:var(--brand-soft); padding:4px 10px; border-radius:99px;">
                    ${state.fulfillmentMode === "delivery" ? "Активный хаб доставки" : "Точка самовывоза"}
                </span>
                <span style="font-size:12px; color:var(--text-muted); font-weight:600;">${store.schedule}</span>
            </div>
            <div style="font-size:17px; font-weight:800; color:var(--text); margin-bottom:4px;">${store.name}</div>
            <div style="font-size:12.5px; color:var(--text-secondary); margin-bottom:6px;">${store.address} · Тел.: ${store.phones}</div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding-top:10px; border-top:1px solid var(--border-subtle); font-size:12px; flex-wrap:wrap; gap:8px;">
            <span style="color:var(--text-secondary);">Мин. заказ: <strong>${formatKZT(store.minOrder)}</strong> (Самовывоз: 0 ₸)</span>
            <span style="display:flex; gap:10px;">
                ${store.links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener" style="color:var(--brand); font-weight:700; text-decoration:none;">${l.label} ↗</a>`).join("")}
            </span>
        </div>
    `;
}

function renderCategories() {
    const list = document.getElementById("categoryList");
    if (!list) return;
    list.innerHTML = CATEGORIES.map((cat) => {
        const count =
            cat.id === "all"
                ? PRODUCTS.length
                : PRODUCTS.filter((p) => p.category === cat.id).length;
        return `
            <li>
                <button class="category-btn ${state.selectedCategory === cat.id ? "active" : ""}"
                        onclick="selectCategory('${cat.id}')">
                    <span class="category-btn-left">
                        <img src="${cat.thumb}" alt="" class="cat-mini-img" loading="lazy" />
                        <span>${cat.shortLabel || cat.name}</span>
                    </span>
                    <span class="cat-count">${count}</span>
                </button>
            </li>
        `;
    }).join("");
}

function selectCategory(catId) {
    state.selectedCategory = catId;
    switchPage("catalog");
    renderCategories();
    renderCatalog();
}

function renderFeaturedWeightedCard() {
    const product = PRODUCTS.find((p) => p.id === 101);
    const inv = product.inventory[state.currentStoreId];
    const stepGrams = state.selectedSteps[product.id] || product.defaultStepGrams;
    const stepKg = stepGrams / 1000;
    const stepPrice = Math.round(inv.price * stepKg);
    const inCart = state.cart[product.id];
    const currentWeightKg = inCart ? inCart.quantity : 0;
    const currentLinePrice = Math.round(currentWeightKg * inv.price);

    const container = document.getElementById("featuredWeightedShowcase");
    container.innerHTML = `
        <div class="featured-visual" onclick="openProductDetailModal(${product.id})" style="cursor:pointer;">
            <img src="${product.image}" alt="${product.name}" />
        </div>

        <div style="display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
            <div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                    <span style="font-size:11.5px; font-weight:800; color:var(--brand-dark); text-transform:uppercase;">Интерактивный калькулятор весового товара · Код 1С: ${product.sku}</span>
                    <span style="font-size:12px; color:var(--brand); font-weight:700;">На складе филиала: ${inv.stock.toFixed(1)} кг</span>
                </div>
                <h3 style="font-size:18px; font-weight:800; margin:4px 0; cursor:pointer;" onclick="openProductDetailModal(${product.id})">
                    ${product.name}
                </h3>
                <p style="font-size:12.5px; color:var(--text-secondary);">
                    ${product.avgPieceNote}. Переключайте шаг фасовки (100 г, 500 г, 1 кг):
                </p>
            </div>

            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:14px; align-items:center;">
                <div class="weight-step-box" style="margin-bottom:0;">
                    <div class="weight-step-label">
                        <span>Шаг выбора веса:</span>
                        <strong>${stepGrams === 1000 ? "1 кг" : stepGrams + " г"} = ${formatKZT(stepPrice)}</strong>
                    </div>
                    <div class="step-buttons">
                        ${product.allowedSteps
                            .map(
                                (st) => `
                            <button class="step-btn ${stepGrams === st ? "active" : ""}"
                                    onclick="setProductStep(${product.id}, ${st})">
                                +${st === 1000 ? "1 кг" : st + " г"}
                            </button>
                        `
                            )
                            .join("")}
                    </div>
                </div>

                <div>
                    <div class="price-row" style="margin-bottom:6px;">
                        <div>
                            ${inv.oldPrice ? `<span class="price-old">${formatKZT(inv.oldPrice)}</span>` : ""}
                            <span class="price-current">${formatKZT(inv.price)}</span>
                            <span class="price-unit">/ за 1 кг</span>
                        </div>
                        <div class="calculated-weight-price">
                            ${
                                currentWeightKg > 0
                                    ? `В корзине: ${formatWeight(currentWeightKg)} = ${formatKZT(currentLinePrice)}`
                                    : `${stepGrams === 1000 ? "1 кг" : stepGrams + " г"} = ${formatKZT(stepPrice)}`
                            }
                        </div>
                    </div>

                    ${
                        currentWeightKg > 0
                            ? `
                        <div class="qty-control">
                            <button class="qty-btn" onclick="changeCartQty(${product.id}, -1)">−</button>
                            <span class="qty-value">${formatWeight(currentWeightKg)} · ${formatKZT(currentLinePrice)}</span>
                            <button class="qty-btn" onclick="changeCartQty(${product.id}, 1)">+</button>
                        </div>
                    `
                            : `
                        <button class="btn-add" onclick="changeCartQty(${product.id}, 1)">
                            Добавить ${stepGrams === 1000 ? "1 кг" : stepGrams + " г"} за ${formatKZT(stepPrice)}
                        </button>
                    `
                    }
                </div>
            </div>
        </div>
    `;
}

function setProductStep(productId, stepGrams) {
    state.selectedSteps[productId] = stepGrams;
    if (state.cart[productId]) {
        state.cart[productId].stepGrams = stepGrams;
    }
    renderFeaturedWeightedCard();
    renderCatalog();
    renderProductionShowcase();
}

function changeCartQty(productId, deltaDirection) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const isWeighted = product.unitType === "weighted";
    const stepGrams = isWeighted ? state.selectedSteps[productId] || product.defaultStepGrams : null;
    const stepDelta = isWeighted ? stepGrams / 1000 : 1;

    const current = state.cart[productId] ? state.cart[productId].quantity : 0;
    const nextQty = Number((current + deltaDirection * stepDelta).toFixed(3));

    if (nextQty <= 0.001) {
        delete state.cart[productId];
    } else {
        state.cart[productId] = {
            quantity: nextQty,
            stepGrams: stepGrams
        };
    }

    renderFeaturedWeightedCard();
    renderCatalog();
    renderProductionShowcase();
    updateHeaderSummary();
    renderProfileModalBody();
}

function toggleFavorite(productId, event) {
    if (event) event.stopPropagation();
    if (state.favorites[productId]) {
        delete state.favorites[productId];
        showServerToast("Убрано из избранного");
    } else {
        state.favorites[productId] = true;
        showServerToast("♥ Товар добавлен в избранное");
    }
    renderCatalog();
    renderProfileModalBody();
}

function renderLiveOrderTracker() {
    const trackerBox = document.getElementById("liveOrderTrackerBox");
    if (!trackerBox) return;
    if (!state.orders || state.orders.length === 0) {
        trackerBox.innerHTML = "";
        return;
    }
    const latest = state.orders[0];
    const stepOrder = ["new", "picking", "picked", "out_for_delivery", "delivered"];
    const currentIdx = Math.max(0, stepOrder.indexOf(latest.status));
    const totalPayable =
        latest.items.reduce((acc, i) => acc + Math.round(i.actualQty * i.unitPrice), 0) +
        (latest.deliveryFee || 0) -
        (latest.bonusSpent || 0);

    trackerBox.innerHTML = `
        <div class="live-order-tracker">
            <div>
                <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
                    <span style="width:8px; height:8px; border-radius:50%; background:var(--brand); display:inline-block;"></span>
                    <strong style="font-size:13.5px;">Активный заказ #${latest.id} · ${formatKZT(totalPayable)}</strong>
                    <span style="font-size:12px; color:var(--text-muted);">(${latest.address})</span>
                </div>
                <div class="tracker-steps-row">
                    ${ORDER_STATUSES.map((st, idx) => {
                        const cls = idx < currentIdx ? "done" : idx === currentIdx ? "current" : "";
                        return `<span class="tracker-step-pill ${cls}">${idx < currentIdx ? "✓ " : ""}${st.label}</span>`;
                    }).join("")}
                </div>
            </div>
            <div style="display:flex; gap:8px;">
                <button class="btn-outline" style="padding:7px 13px; font-size:12px;" onclick="switchPage('picker')">
                    Терминал сборки →
                </button>
            </div>
        </div>
    `;
}

function renderProductCardHtml(p) {
    const inv = p.inventory[state.currentStoreId];
    if (!inv) return "";
    const isWeighted = p.unitType === "weighted";
    const stepGrams = isWeighted ? state.selectedSteps[p.id] || p.defaultStepGrams : null;
    const stepKg = isWeighted ? stepGrams / 1000 : 1;
    const stepPrice = Math.round(inv.price * stepKg);
    const inCart = state.cart[p.id];
    const currentQty = inCart ? inCart.quantity : 0;
    const currentLineTotal = Math.round(currentQty * inv.price);
    const discountPct = inv.oldPrice ? Math.round(((inv.oldPrice - inv.price) / inv.oldPrice) * 100) : 0;
    const isFav = Boolean(state.favorites[p.id]);

    return `
        <article class="product-card">
            <div>
                <div class="product-thumb" onclick="openProductDetailModal(${p.id})" title="Открыть карточку товара">
                    <img src="${p.image}" alt="${p.name}" loading="lazy" />
                    <div class="thumb-badges-top">
                        <div style="display:flex; gap:4px; flex-wrap:wrap;">
                            ${discountPct > 0 ? `<span class="badge-discount">−${discountPct}%</span>` : ""}
                            ${p.isNovelty ? `<span class="novelty-badge">Новинка</span>` : ""}
                            ${p.isSzpt ? `<span class="szpt-badge">СПК Тобол</span>` : ""}
                        </div>
                        <button class="fav-heart-btn ${isFav ? "active" : ""}" onclick="toggleFavorite(${p.id}, event)" title="В избранное">
                            ${isFav ? "♥" : "♡"}
                        </button>
                    </div>
                    ${
                        p.isOwnProduction
                            ? `<div class="thumb-own-tag">Пекарня и цех «Азия»</div>`
                            : ""
                    }
                </div>

                <div class="card-price-block">
                    <span class="price-current ${discountPct > 0 ? "has-promo" : ""}">${formatKZT(inv.price)}</span>
                    ${inv.oldPrice ? `<span class="price-old">${formatKZT(inv.oldPrice)}</span>` : ""}
                    <span class="price-unit">/ ${isWeighted ? "1 кг" : "шт"}</span>
                </div>

                <h3 class="product-title" onclick="openProductDetailModal(${p.id})">${p.name}</h3>

                <div class="product-weight-hint">
                    <span>${isWeighted ? `${stepGrams === 1000 ? "1 кг" : stepGrams + " г"} = ${formatKZT(stepPrice)}` : "Штучный товар"}</span>
                    <span style="color:var(--brand); font-weight:700;">${isWeighted ? inv.stock.toFixed(1) + " кг" : inv.stock + " шт"}</span>
                </div>
            </div>

            <div>
                ${
                    isWeighted
                        ? `
                    <div class="compact-step-pills" style="grid-template-columns: repeat(${p.allowedSteps.length}, 1fr);">
                        ${p.allowedSteps
                            .map(
                                (st) => `
                            <button class="step-btn ${stepGrams === st ? "active" : ""}"
                                    onclick="setProductStep(${p.id}, ${st})">
                                ${st === 1000 ? "1 кг" : st + " г"}
                            </button>
                        `
                            )
                            .join("")}
                    </div>
                `
                        : ""
                }

                ${
                    currentQty > 0
                        ? `
                    <div class="qty-control">
                        <button class="qty-btn" onclick="changeCartQty(${p.id}, -1)">−</button>
                        <span class="qty-value">
                            ${isWeighted ? formatWeight(currentQty) : currentQty + " шт"} · ${formatKZT(currentLineTotal)}
                        </span>
                        <button class="qty-btn" onclick="changeCartQty(${p.id}, 1)">+</button>
                    </div>
                `
                        : `
                    <button class="btn-add" onclick="changeCartQty(${p.id}, 1)">
                        <span>+ В корзину</span>
                        ${isWeighted ? `<span style="opacity:0.65; font-size:11.5px;">(${stepGrams === 1000 ? "1 кг" : stepGrams + " г"})</span>` : ""}
                    </button>
                `
                }
            </div>
        </article>
    `;
}

const KOSTANAY_BRANDS = [
    { id: "all", label: "Все производители (100+)" },
    { id: "asiya", label: "Собственное производство «Азия»" },
    { id: "bayan_sulu", label: "Ф-ка «Баян Сулу» (Костанай)" },
    { id: "dep", label: "Завод «ДЕП» (Костанай)" },
    { id: "selo_lesnoe", label: "«Село Лесное» / «Новый День»" },
    { id: "korona", label: "Мелькомбинат «Корона»" },
    { id: "szpt", label: "Стабфонд СПК «Тобол» (СЗПТ)" }
];

const READY_BUNDLES = [
    {
        id: "breakfast",
        badge: "Хит утра · Экономия времени",
        title: "Горячий семейный завтрак из пекарни",
        subtitle: "Формовой хлеб из печи, круассаны, масло «Село Лесное», молоко «ДЕП» и яйцо С1",
        items: [
            { productId: 201, qty: 1 },
            { productId: 215, qty: 1 },
            { productId: 206, qty: 1 },
            { productId: 205, qty: 1 },
            { productId: 229, qty: 1 }
        ]
    },
    {
        id: "tea_kostanay",
        badge: "Гордость Костаная",
        title: "Чаепитие с «Баян Сулу» и «Мечтой»",
        subtitle: "Пирожное «Мечта», торт «Медовый», конфеты «Баян Сулу» и кенийский чай «Ассам»",
        items: [
            { productId: 203, qty: 1 },
            { productId: 204, qty: 1 },
            { productId: 337, qty: 0.5 },
            { productId: 341, qty: 1 }
        ]
    },
    {
        id: "quick_dinner",
        badge: "Ужин за 15 минут",
        title: "Домашний ужин без хлопот у плиты",
        subtitle: "Пельмени ручной лепки «Азия», сметана «Село Лесное», салат «Цезарь» и ржаной хлеб",
        items: [
            { productId: 207, qty: 1 },
            { productId: 227, qty: 1 },
            { productId: 104, qty: 0.5 },
            { productId: 210, qty: 1 }
        ]
    },
    {
        id: "szpt_weekly",
        badge: "Минимальная наценка · СЗПТ",
        title: "Социальная корзина на неделю",
        subtitle: "Мука «Корона» 2 кг, масло 1 л, гречка, рис, картофель 2 кг, морковь, молоко «ДЕП» и хлеб",
        items: [
            { productId: 233, qty: 1 },
            { productId: 234, qty: 1 },
            { productId: 235, qty: 1 },
            { productId: 106, qty: 2.0 },
            { productId: 205, qty: 2 },
            { productId: 201, qty: 2 }
        ]
    }
];

function matchProductBrand(p, brandId) {
    if (!brandId || brandId === "all") return true;
    const text = `${p.name} ${p.avgPieceNote || ""}`.toLowerCase();
    if (brandId === "asiya") return Boolean(p.isOwnProduction);
    if (brandId === "bayan_sulu") return text.includes("баян сулу") || text.includes("казахстанск");
    if (brandId === "dep") return text.includes("деп");
    if (brandId === "selo_lesnoe") return text.includes("село лесное") || text.includes("новый день") || text.includes("милх");
    if (brandId === "korona") return text.includes("корона") || text.includes("геркулес");
    if (brandId === "szpt") return Boolean(p.isSzpt);
    return true;
}

function setBrandFilter(brandId) {
    state.selectedBrand = brandId;
    switchPage("catalog");
    renderCatalog();
}

function renderBrandChips() {
    const bar = document.getElementById("brandChipsBar");
    if (!bar) return;
    const currentBrand = state.selectedBrand || "all";
    bar.innerHTML = KOSTANAY_BRANDS.map(
        (b) => `
        <button class="brand-chip-btn ${currentBrand === b.id ? "active" : ""}" onclick="setBrandFilter('${b.id}')">
            ${b.label}
        </button>
    `
    ).join("");
}

function addBundleToCart(bundleId) {
    const bundle = READY_BUNDLES.find((b) => b.id === bundleId);
    if (!bundle) return;
    let added = 0;
    bundle.items.forEach(({ productId, qty }) => {
        const p = PRODUCTS.find((item) => item.id === productId);
        if (!p) return;
        const stepGrams = p.unitType === "weighted" ? p.defaultStepGrams || 500 : null;
        const current = state.cart[p.id] ? state.cart[p.id].quantity : 0;
        state.cart[p.id] = {
            quantity: Number((current + qty).toFixed(3)),
            stepGrams
        };
        added++;
    });
    renderFeaturedWeightedCard();
    renderCatalog();
    updateHeaderSummary();
    renderProfileModalBody();
    showServerToast(`🧺 Набор «${bundle.title}» (${added} поз.) добавлен в корзину!`);
}

function renderReadyBundles(showBundles) {
    const container = document.getElementById("readyBundlesSection");
    if (!container) return;
    if (!showBundles) {
        container.innerHTML = "";
        return;
    }

    container.innerHTML = `
        <div class="bundles-section-box">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div>
                    <h3 style="font-size:18px; font-weight:800; letter-spacing:-0.02em; margin:0;">
                        Готовые продуктовые наборы и корзины в 1 клик
                    </h3>
                    <span style="font-size:12.5px; color:var(--text-muted);">
                        Собрали самые популярные сочетания продуктов «Азия» для завтрака, ужина и чаепития
                    </span>
                </div>
            </div>

            <div class="bundles-grid">
                ${READY_BUNDLES.map((b) => {
                    let bundleTotal = 0;
                    const resolvedProducts = [];
                    b.items.forEach(({ productId, qty }) => {
                        const prod = PRODUCTS.find((p) => p.id === productId);
                        if (prod && prod.inventory[state.currentStoreId]) {
                            bundleTotal += Math.round(prod.inventory[state.currentStoreId].price * qty);
                            resolvedProducts.push(prod);
                        }
                    });
                    return `
                        <div class="bundle-card">
                            <div>
                                <span style="display:inline-block; font-size:10.5px; font-weight:800; color:var(--brand-dark); background:var(--brand-soft); padding:3px 9px; border-radius:99px; margin-bottom:8px;">
                                    ${b.badge}
                                </span>
                                <div class="bundle-thumbs-row" style="margin-bottom:8px;">
                                    ${resolvedProducts
                                        .slice(0, 4)
                                        .map((rp) => `<img src="${rp.image}" alt="${rp.name}" title="${rp.name}" />`)
                                        .join("")}
                                    <span style="font-size:11.5px; font-weight:800; color:var(--text-muted); margin-left:4px;">
                                        ${b.items.length} тов.
                                    </span>
                                </div>
                                <h4 style="font-size:14.5px; font-weight:800; margin:0 0 4px; line-height:1.25;">${b.title}</h4>
                                <p style="font-size:12px; color:var(--text-secondary); line-height:1.35; margin:0;">${b.subtitle}</p>
                            </div>
                            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding-top:8px; border-top:1px solid var(--border-subtle);">
                                <div>
                                    <span style="font-size:11px; color:var(--text-muted); display:block;">Весь набор:</span>
                                    <strong style="font-size:16px; font-weight:800; color:var(--text);">${formatKZT(bundleTotal)}</strong>
                                </div>
                                <button class="btn-add" style="width:auto; padding:8px 14px;" onclick="addBundleToCart('${b.id}')">
                                    + В корзину
                                </button>
                            </div>
                        </div>
                    `;
                }).join("")}
            </div>
        </div>
    `;
}

const POPULAR_SEARCH_TAGS = [
    "горячий хлеб",
    "пирожное Мечта",
    "Баян Сулу",
    "молоко ДЕП",
    "пельмени",
    "торт",
    "салат",
    "Село Лесное",
    "мука Корона"
];

function openSearchDropdown() {
    renderSearchDropdown();
    const drop = document.getElementById("liveSearchDropdown");
    if (drop) drop.style.display = "block";
}

function closeSearchDropdown() {
    const drop = document.getElementById("liveSearchDropdown");
    if (drop) drop.style.display = "none";
}

function applySearchTag(tagText) {
    const input = document.getElementById("searchInput");
    if (input) input.value = tagText;
    switchPage("catalog");
    renderCatalog();
    renderSearchDropdown();
}

function renderSearchDropdown() {
    const drop = document.getElementById("liveSearchDropdown");
    const input = document.getElementById("searchInput");
    if (!drop || !input) return;

    const query = (input.value || "").trim().toLowerCase();
    const matches = query
        ? PRODUCTS.filter(
              (p) =>
                  p.name.toLowerCase().includes(query) ||
                  (p.avgPieceNote && p.avgPieceNote.toLowerCase().includes(query))
          ).slice(0, 6)
        : PRODUCTS.filter((p) => p.isOwnProduction || p.inventory[state.currentStoreId]?.oldPrice).slice(0, 5);

    drop.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span style="font-size:11px; font-weight:800; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.05em;">
                Часто ищут в Костанае:
            </span>
            <button type="button" style="border:none; background:transparent; font-size:12px; color:var(--text-muted); cursor:pointer; font-weight:700;" onclick="closeSearchDropdown()">
                Закрыть ✕
            </button>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:12px;">
            ${POPULAR_SEARCH_TAGS.map(
                (t) => `<button type="button" class="search-tag-pill" onclick="applySearchTag('${t}')">🔍 ${t}</button>`
            ).join("")}
            ${
                query
                    ? `<button type="button" class="search-tag-pill" style="color:var(--danger);" onclick="applySearchTag('')">Сбросить поиск ✕</button>`
                    : ""
            }
        </div>
        <div style="font-size:11px; font-weight:800; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.05em; margin-bottom:6px;">
            ${query ? `Найдено по запросу «${query}»:` : "Популярные товары дня:"}
        </div>
        <div style="display:flex; flex-direction:column; gap:4px;">
            ${
                matches.length === 0
                    ? `<div style="padding:12px; font-size:13px; color:var(--text-muted);">По запросу ничего не найдено. Попробуйте выбрать другой отдел.</div>`
                    : matches
                          .map((p) => {
                              const inv = p.inventory[state.currentStoreId] || { price: 0 };
                              return `
                                <div class="search-result-row">
                                    <div style="display:flex; align-items:center; gap:10px; cursor:pointer; flex:1;" onclick="closeSearchDropdown(); openProductDetailModal(${p.id});">
                                        <img src="${p.image}" alt="" style="width:42px; height:42px; border-radius:10px; object-fit:cover; flex-shrink:0;" />
                                        <div>
                                            <div style="font-size:13px; font-weight:700; line-height:1.25;">${p.name}</div>
                                            <div style="font-size:11.5px; color:var(--brand); font-weight:800;">
                                                ${formatKZT(inv.price)} / ${p.unitType === "weighted" ? "1 кг" : "шт"}
                                            </div>
                                        </div>
                                    </div>
                                    <button type="button" class="btn-add" style="width:auto; padding:6px 12px; font-size:12px;" onclick="changeCartQty(${p.id}, 1); renderSearchDropdown();">
                                        + В корзину
                                    </button>
                                </div>
                              `;
                          })
                          .join("")
            }
        </div>
    `;
}

document.addEventListener("click", (e) => {
    const wrap = document.getElementById("headerSearchWrap");
    if (wrap && !wrap.contains(e.target)) {
        closeSearchDropdown();
    }
});

function renderCatalog() {
    renderLiveOrderTracker();
    renderStoriesHighlights();
    renderBrandChips();

    const query = (document.getElementById("searchInput").value || "").trim().toLowerCase();
    const promoOnly = document.getElementById("promoOnlyCheckbox").checked;
    const sortBy = document.getElementById("sortSelect") ? document.getElementById("sortSelect").value : "popular";
    const activeBrand = state.selectedBrand || "all";
    const catObj = CATEGORIES.find((c) => c.id === state.selectedCategory) || CATEGORIES[0];

    const singleHeader = document.getElementById("singleShelfHeader");
    const shelvesContainer = document.getElementById("departmentShelvesContainer");
    const grid = document.getElementById("productsGrid");

    const isShelfMode =
        state.selectedCategory === "all" &&
        state.quickFilter === "all" &&
        activeBrand === "all" &&
        !query &&
        !promoOnly &&
        sortBy === "popular";

    renderReadyBundles(isShelfMode);
    renderChefRecipes(isShelfMode);

    if (isShelfMode && shelvesContainer) {
        if (singleHeader) singleHeader.style.display = "none";
        grid.innerHTML = "";
        shelvesContainer.innerHTML = CATEGORIES.filter((c) => c.id !== "all")
            .map((cat) => {
                const catProducts = PRODUCTS.filter(
                    (p) =>
                        p.category === cat.id &&
                        p.inventory[state.currentStoreId] &&
                        p.inventory[state.currentStoreId].stock > 0
                );
                if (catProducts.length === 0) return "";
                return `
                    <div class="department-shelf">
                        <div class="shelf-title-bar">
                            <div class="shelf-title-left">
                                <img src="${cat.thumb}" alt="${cat.name}" loading="lazy" />
                                <div>
                                    <h3>${cat.name}</h3>
                                    <span>${cat.subcategories}</span>
                                </div>
                            </div>
                            <button class="shelf-more-btn" onclick="selectCategory('${cat.id}')">
                                Все ${catProducts.length} →
                            </button>
                        </div>
                        <div class="products-grid">
                            ${catProducts.map((p) => renderProductCardHtml(p)).join("")}
                        </div>
                    </div>
                `;
            })
            .join("");
        return;
    }

    if (shelvesContainer) shelvesContainer.innerHTML = "";
    if (singleHeader) singleHeader.style.display = "flex";

    const brandObj = KOSTANAY_BRANDS.find((b) => b.id === activeBrand);
    document.getElementById("currentCategoryTitle").textContent =
        state.quickFilter === "favorites"
            ? "♥ Избранные товары"
            : activeBrand !== "all" && state.selectedCategory === "all"
            ? brandObj.label
            : catObj.name;

    const subcatEl = document.getElementById("currentCategorySubcategories");
    if (subcatEl) {
        const parts = (catObj.subcategories || "")
            .split("•")
            .map((s) => s.trim())
            .filter(Boolean);
        if (parts.length > 1 && state.selectedCategory !== "all") {
            subcatEl.innerHTML = `
                <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px;">
                    <button type="button" class="search-tag-pill ${!query ? "active" : ""}" onclick="applySearchTag('')">Все в отделе</button>
                    ${parts
                        .map((part) => {
                            const shortKey = part.split(",")[0].split(" ")[0].replace(/[^а-яА-Яa-zA-Z0-9-]/g, "");
                            return `<button type="button" class="search-tag-pill" onclick="applySearchTag('${shortKey}')">${part}</button>`;
                        })
                        .join("")}
                </div>
            `;
        } else {
            subcatEl.textContent = catObj.subcategories || "";
        }
    }

    let filtered = PRODUCTS.filter((p) => {
        const inv = p.inventory[state.currentStoreId];
        if (!inv || inv.stock <= 0) return false;
        if (state.selectedCategory !== "all" && p.category !== state.selectedCategory) return false;
        if (!matchProductBrand(p, activeBrand)) return false;
        if (promoOnly && !inv.oldPrice) return false;

        if (state.quickFilter === "own_prod" && !p.isOwnProduction) return false;
        if (state.quickFilter === "promo" && !inv.oldPrice) return false;
        if (state.quickFilter === "weighted" && p.unitType !== "weighted") return false;
        if (state.quickFilter === "novelty" && !p.isNovelty) return false;
        if (state.quickFilter === "szpt" && !p.isSzpt) return false;
        if (state.quickFilter === "halal") {
            const txt = `${p.name} ${p.avgPieceNote || ""}`.toLowerCase();
            if (txt.includes("свинин") || txt.includes("ветчин")) return false;
        }
        if (state.quickFilter === "fitness") {
            const fitCats = ["produce", "dairy", "meat", "beverages"];
            const txt = `${p.name} ${p.avgPieceNote || ""}`.toLowerCase();
            if (!fitCats.includes(p.category) && !txt.includes("цельнозерн") && !txt.includes("греч") && !txt.includes("овсян")) {
                return false;
            }
        }
        if (state.quickFilter === "favorites" && !state.favorites[p.id]) return false;

        if (query && !p.name.toLowerCase().includes(query) && !p.avgPieceNote.toLowerCase().includes(query)) {
            return false;
        }
        return true;
    });

    if (sortBy === "discount") {
        filtered.sort((a, b) => {
            const invA = a.inventory[state.currentStoreId];
            const invB = b.inventory[state.currentStoreId];
            const discA = invA.oldPrice ? (invA.oldPrice - invA.price) / invA.oldPrice : 0;
            const discB = invB.oldPrice ? (invB.oldPrice - invB.price) / invB.oldPrice : 0;
            return discB - discA;
        });
    } else if (sortBy === "price_asc") {
        filtered.sort((a, b) => a.inventory[state.currentStoreId].price - b.inventory[state.currentStoreId].price);
    } else if (sortBy === "price_desc") {
        filtered.sort((a, b) => b.inventory[state.currentStoreId].price - a.inventory[state.currentStoreId].price);
    }

    const store = getCurrentStore();
    document.getElementById("catalogCountLabel").textContent = `${store.shortName}: ${filtered.length} тов.`;

    grid.innerHTML = filtered.map((p) => renderProductCardHtml(p)).join("");
}

// ============================================================================
// ДЕТАЛЬНАЯ КАРТОЧКА ТОВАРА + НАЛИЧИЕ ВО ВСЕХ 6 ФИЛИАЛАХ КОСТАНАЯ
// ============================================================================
function openProductDetailModal(productId) {
    const p = PRODUCTS.find((item) => item.id === productId);
    if (!p) return;

    const inv = p.inventory[state.currentStoreId];
    const isWeighted = p.unitType === "weighted";
    const stepGrams = isWeighted ? state.selectedSteps[p.id] || p.defaultStepGrams : null;
    const stepKg = isWeighted ? stepGrams / 1000 : 1;
    const stepPrice = Math.round(inv.price * stepKg);
    const inCart = state.cart[p.id];
    const currentQty = inCart ? inCart.quantity : 0;
    const currentLineTotal = Math.round(currentQty * inv.price);

    document.getElementById("productDetailModalTitle").textContent = p.name;
    const body = document.getElementById("productDetailModalBody");

    body.innerHTML = `
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:22px; margin-bottom:22px;">
            <div style="border-radius:var(--radius-lg); overflow:hidden; background:var(--bg); height:240px; position:relative;">
                <img src="${p.image}" alt="${p.name}" style="width:100%; height:100%; object-fit:cover;" />
            </div>

            <div style="display:flex; flex-direction:column; justify-content:space-between;">
                <div>
                    ${
                        p.isOwnProduction
                            ? `<div style="display:inline-block; background:#fffbeb; color:#92400e; border:1px solid #fde68a; font-size:11.5px; font-weight:700; padding:4px 10px; border-radius:99px; margin-bottom:8px;">Собственное производство «Азия» — готовим сегодня из свежих ингредиентов</div>`
                            : ""
                    }
                    <div style="font-size:12.5px; color:var(--text-muted); margin-bottom:8px;">
                        Код номенклатуры 1С: <strong>${p.sku}</strong> · Тип: <strong>${isWeighted ? "Весовой товар" : "Штучный товар"}</strong>
                    </div>
                    <p style="font-size:14px; color:var(--text-secondary); margin-bottom:12px;">${p.avgPieceNote}</p>
                    <div style="background:var(--bg); padding:12px 14px; border-radius:var(--radius-md); font-size:13px; margin-bottom:14px;">
                        <strong>Пищевая и энергетическая ценность:</strong><br/>
                        ${p.kcal}
                    </div>
                </div>

                <div>
                    <div class="price-row">
                        <div>
                            ${inv.oldPrice ? `<span class="price-old">${formatKZT(inv.oldPrice)}</span>` : ""}
                            <span class="price-current" style="font-size:24px;">${formatKZT(inv.price)}</span>
                            <span class="price-unit">/ ${isWeighted ? "за 1 кг" : "за 1 шт"}</span>
                        </div>
                        ${
                            isWeighted
                                ? `<span class="calculated-weight-price">${stepGrams === 1000 ? "1 кг" : stepGrams + " г"} = ${formatKZT(stepPrice)}</span>`
                                : ""
                        }
                    </div>

                    ${
                        currentQty > 0
                            ? `
                        <div class="qty-control">
                            <button class="qty-btn" onclick="changeCartQty(${p.id}, -1); openProductDetailModal(${p.id});">−</button>
                            <span class="qty-value">${isWeighted ? formatWeight(currentQty) : currentQty + " шт"} · ${formatKZT(currentLineTotal)}</span>
                            <button class="qty-btn" onclick="changeCartQty(${p.id}, 1); openProductDetailModal(${p.id});">+</button>
                        </div>
                    `
                            : `
                        <button class="btn-primary-solid" onclick="changeCartQty(${p.id}, 1); openProductDetailModal(${p.id});">
                            ${isWeighted ? `Добавить ${stepGrams === 1000 ? "1 кг" : stepGrams + " г"} за ${formatKZT(stepPrice)}` : `Добавить в корзину за ${formatKZT(inv.price)}`}
                        </button>
                    `
                    }
                </div>
            </div>
        </div>

        <h4 style="font-size:15px; margin-bottom:10px;">Наличие и цены во всех 6 филиалах «Азия» в г. Костанай (Мультискладовость 1С)</h4>
        <div style="border:1px solid var(--border); border-radius:var(--radius-md); overflow:hidden; font-size:13px; margin-bottom:18px;">
            ${STORES.map((s) => {
                const stInv = p.inventory[s.id];
                const isSelected = s.id === state.currentStoreId;
                return `
                    <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; border-bottom:1px solid var(--border); background:${isSelected ? "var(--brand-soft)" : "#fff"}; gap:8px; flex-wrap:wrap;">
                        <div>
                            <strong>${s.name}</strong> ${isSelected ? `<span style="color:var(--brand); font-size:11px; font-weight:800;">(Выбран сейчас)</span>` : ""}
                            <div style="font-size:11.5px; color:var(--text-muted);">${s.address} · ${s.schedule}</div>
                        </div>
                        <div style="display:flex; align-items:center; gap:12px;">
                            <span style="color:var(--brand); font-weight:700;">
                                В наличии: ${isWeighted ? stInv.stock.toFixed(1) + " кг" : stInv.stock + " шт"}
                            </span>
                            <strong>${formatKZT(stInv.price)}</strong>
                            ${
                                !isSelected
                                    ? `<button class="btn-outline" style="padding:5px 12px; font-size:11.5px;" onclick="changeStore(${s.id}); openProductDetailModal(${p.id});">Выбрать склад</button>`
                                    : ""
                            }
                        </div>
                    </div>
                `;
            }).join("")}
        </div>

        <h4 style="font-size:15px; margin-bottom:10px;">С этим товаром часто покупают в «Азии»</h4>
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap:10px; margin-bottom:20px;">
            ${PRODUCTS.filter((item) => item.id !== p.id && item.isOwnProduction)
                .slice(0, 3)
                .map((rec) => {
                    const recInv = rec.inventory[state.currentStoreId];
                    return `
                        <div style="border:1px solid var(--border); border-radius:12px; padding:10px; display:flex; flex-direction:column; justify-content:space-between; gap:8px; background:var(--bg);">
                            <div style="display:flex; gap:10px; align-items:center; cursor:pointer;" onclick="openProductDetailModal(${rec.id})">
                                <img src="${rec.image}" alt="" style="width:46px; height:46px; border-radius:10px; object-fit:cover; flex-shrink:0;" />
                                <div>
                                    <div style="font-size:12px; font-weight:700; line-height:1.25;">${rec.name}</div>
                                    <div style="font-size:12.5px; font-weight:800; color:var(--brand); margin-top:2px;">${formatKZT(recInv.price)}</div>
                                </div>
                            </div>
                            <button class="btn-add" style="padding:6px 10px; font-size:12px;" onclick="changeCartQty(${rec.id}, 1); openProductDetailModal(${p.id});">
                                + Добавить в корзину
                            </button>
                        </div>
                    `;
                })
                .join("")}
        </div>

        <div style="border-top:1px solid var(--border); padding-top:16px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                <h4 style="font-size:15px; margin:0;">Отзывы покупателей Костаная (${getProductReviews(p.id).length})</h4>
                <span style="color:#f59e0b; font-weight:800; font-size:13.5px;">★★★★★ 4.9 / 5.0</span>
            </div>
            <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">
                ${getProductReviews(p.id)
                    .map(
                        (rv) => `
                    <div style="background:var(--bg); border:1px solid var(--border); border-radius:12px; padding:10px 14px; font-size:12.5px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                            <strong>${rv.author} · <span style="font-weight:500; color:var(--text-muted);">${rv.branch}</span></strong>
                            <span style="color:#f59e0b; font-weight:800;">${"★".repeat(rv.stars)}</span>
                        </div>
                        <div style="color:var(--text-secondary);">${rv.text}</div>
                    </div>
                `
                    )
                    .join("")}
            </div>
            <form onsubmit="submitProductReview(event, ${p.id})" style="display:flex; gap:8px; flex-wrap:wrap;">
                <select id="revStars-${p.id}" style="padding:8px 10px; border:1px solid var(--border); border-radius:10px; font-size:12.5px; font-weight:700;">
                    <option value="5">★★★★★ (5)</option>
                    <option value="4">★★★★☆ (4)</option>
                </select>
                <input type="text" id="revText-${p.id}" placeholder="Напишите ваш отзыв о свежести и вкусе товара..." style="flex:1; min-width:200px; padding:8px 12px; border:1px solid var(--border); border-radius:10px; font-size:12.5px;" required />
                <button type="submit" class="btn-outline" style="padding:8px 14px; font-size:12.5px;">Оставить отзыв (+15 бонусов)</button>
            </form>
        </div>
    `;

    document.getElementById("productDetailModal").classList.add("open");
}

function getProductReviews(productId) {
    if (!state.productReviews) {
        state.productReviews = {};
    }
    if (!state.productReviews[productId]) {
        state.productReviews[productId] = [
            {
                author: "Гульнара К.",
                branch: "ЖК «Жана Кала» (пр. Абая, 111)",
                stars: 5,
                text: "Всегда берем в «Азии» — свежайшее качество, сборщик аккуратно упаковал и проверил срок годности!"
            },
            {
                author: "Ерлан М.",
                branch: "9-й микрорайон, 6",
                stars: 5,
                text: "Доставили за 35 минут, выпечка приехала еще теплой в отдельном крафт-пакете. Спасибо!"
            }
        ];
    }
    return state.productReviews[productId];
}

function submitProductReview(event, productId) {
    event.preventDefault();
    const stars = Number(document.getElementById(`revStars-${productId}`)?.value || 5);
    const text = (document.getElementById(`revText-${productId}`)?.value || "").trim();
    if (!text) return;

    const store = getCurrentStore();
    const list = getProductReviews(productId);
    list.unshift({
        author: state.user.name,
        branch: store.shortName,
        stars,
        text
    });
    state.user.bonusBalance += 15;
    state.user.bonusHistory.unshift({
        id: `BH-${Math.floor(200 + Math.random() * 800)}`,
        date: "Только что",
        title: `Бонусы за отзыв о товаре #${productId}`,
        branch: store.shortName,
        amount: 15,
        type: "earn"
    });
    updateHeaderSummary();
    openProductDetailModal(productId);
    showServerToast("🎉 Спасибо за отзыв! На вашу карту «Азия Клуб» начислено +15 бонусов.");
}

function closeProductDetailModal() {
    document.getElementById("productDetailModal").classList.remove("open");
}

function renderProductionShowcase(deptFilter, btnEl) {
    if (deptFilter) state.productionDeptFilter = deptFilter;
    const activeDept = state.productionDeptFilter || "all";
    if (btnEl) {
        document.querySelectorAll("#productionDeptTabs .quick-chip-btn").forEach((b) => b.classList.remove("active"));
        btnEl.classList.add("active");
    }
    const grid = document.getElementById("productionShowcaseGrid");
    if (!grid) return;
    const items = PRODUCTS.filter((p) => {
        if (!p.isOwnProduction) return false;
        const inv = p.inventory[state.currentStoreId];
        if (!inv || inv.stock <= 0) return false;
        if (activeDept !== "all" && p.category !== activeDept) return false;
        return true;
    });
    grid.innerHTML = items.map((p) => renderProductCardHtml(p)).join("");
}

function filterStoresDirectory(filterCode, btnEl) {
    state.storesFilter = filterCode || "all";
    if (btnEl) {
        document.querySelectorAll("#storesFilterBar .quick-chip-btn").forEach((b) => b.classList.remove("active"));
        btnEl.classList.add("active");
    }
    renderStoresDirectory();
}

function renderStoresDirectory() {
    const grid = document.getElementById("storesDirectoryGrid");
    if (!grid) return;

    const filterCode = state.storesFilter || "all";
    const filteredStores = STORES.filter((s) => {
        const text = `${s.schedule} ${s.features}`.toLowerCase();
        if (filterCode === "late") return text.includes("22:30") || text.includes("23:00");
        if (filterCode === "kso") return text.includes("самообслуживания") || text.includes("ксо");
        if (filterCode === "cafe") return text.includes("кафетерий") || text.includes("кофе");
        if (filterCode === "bakery") return text.includes("пекарн") || text.includes("кулинар");
        return true;
    });

    grid.innerHTML = filteredStores.map((s) => {
        const isCurrent = s.id === state.currentStoreId;
        const inStockCount = PRODUCTS.filter((p) => p.inventory[s.id] && p.inventory[s.id].stock > 0).length;
        return `
            <div class="branch-card ${isCurrent ? "active-branch" : ""}">
                <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:8px; flex-wrap:wrap;">
                        <span style="font-size:11.5px; font-weight:800; color:var(--brand-dark); background:var(--brand-soft); padding:4px 10px; border-radius:99px;">
                            Филиал №${s.id} · ${s.sector}
                        </span>
                        <span style="font-size:11.5px; font-weight:800; color:var(--brand);">
                            ${isCurrent ? "✓ Активный филиал · " : ""}В наличии: ${inStockCount} тов.
                        </span>
                    </div>
                    <h3 style="font-size:18px; margin-bottom:6px;">${s.name}</h3>
                    <p style="font-size:13.5px; margin-bottom:4px; color:var(--text-secondary);"><strong>Адрес:</strong> ${s.address}</p>
                    <p style="font-size:13.5px; margin-bottom:4px; color:var(--text-secondary);"><strong>График работы:</strong> ${s.schedule}</p>
                    <p style="font-size:13.5px; margin-bottom:10px; color:var(--text-secondary);"><strong>Телефоны:</strong> ${s.phones}</p>
                    <div style="font-size:12.5px; color:var(--text-muted); background:var(--bg); padding:10px 12px; border-radius:var(--radius-sm);">
                        <strong>Инфраструктура:</strong> ${s.features}
                    </div>
                </div>

                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding-top:10px; border-top:1px solid var(--border);">
                    <div style="display:flex; gap:12px; font-size:13px; font-weight:700;">
                        ${s.links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener" style="color:var(--brand); text-decoration:none;">${l.label} ↗</a>`).join(" · ")}
                    </div>
                    <button class="btn-outline" style="padding:7px 14px; font-size:12.5px;" onclick="changeStore(${s.id}); switchPage('catalog');">
                        ${isCurrent ? "Выбран для покупок" : "Выбрать этот супермаркет"}
                    </button>
                </div>
            </div>
        `;
    }).join("");
}

function updateCakeCalculator() {
    const fillingSel = document.getElementById("cakeFilling");
    const weightInput = document.getElementById("cakeWeight");
    const decorSel = document.getElementById("cakeDecorSelect");
    const box = document.getElementById("cakePriceEstimateBox");
    if (!fillingSel || !weightInput || !box) return;

    const selectedOpt = fillingSel.options[fillingSel.selectedIndex];
    const pricePerKg = Number((selectedOpt && selectedOpt.getAttribute("data-price")) || 4800);
    const weightKg = Math.max(1.5, parseFloat(weightInput.value) || 2.0);
    const decorOpt = decorSel ? decorSel.options[decorSel.selectedIndex] : null;
    const decorExtra = Number((decorOpt && decorOpt.getAttribute("data-extra")) || 0);
    const estimatedTotal = Math.round(pricePerKg * weightKg + decorExtra);

    box.innerHTML = `
        <div>
            <div style="font-size:11.5px; font-weight:800; color:var(--brand-dark); text-transform:uppercase; letter-spacing:0.04em;">
                Онлайн-калькулятор кондитерского цеха «Азия»
            </div>
            <div style="font-size:13px; color:var(--text-secondary); margin-top:2px;">
                Основа: <strong>${formatKZT(pricePerKg)}/кг × ${weightKg} кг</strong> ${decorExtra > 0 ? `+ декор <strong>${formatKZT(decorExtra)}</strong>` : "+ классическая надпись кремом (бесплатно)"}
            </div>
        </div>
        <div style="text-align:right;">
            <div style="font-size:11.5px; color:var(--text-muted);">Ориентировочная стоимость торта:</div>
            <div style="font-size:22px; font-weight:800; color:var(--brand);">${formatKZT(estimatedTotal)}</div>
        </div>
    `;
    return estimatedTotal;
}

async function submitCustomCakeOrder(event) {
    event.preventDefault();
    const cakeEvent = document.getElementById("cakeEvent").value;
    const filling = document.getElementById("cakeFilling").value;
    const weight = document.getElementById("cakeWeight").value;
    const decorSel = document.getElementById("cakeDecorSelect");
    const decorText = decorSel ? decorSel.value : "Классическое оформление";
    const estimatedPrice = updateCakeCalculator() || 9600;
    const storeId = Number(document.getElementById("cakeStoreSelect").value);
    const store = STORES.find((s) => s.id === storeId) || STORES[0];
    const customerName = document.getElementById("cakeCustomerName").value;
    const phone = document.getElementById("cakeCustomerPhone").value;
    const rawNotes = document.getElementById("cakeNotes").value;
    const notes = `${decorText}. ${rawNotes} (Расчет калькулятора: ~${formatKZT(estimatedPrice)})`.trim();
    const reqId = `CAKE-2026-${Math.floor(100 + Math.random() * 900)}`;

    const payload = {
        id: reqId,
        event: cakeEvent,
        filling,
        weightKg: Number(weight),
        storeId,
        customerName,
        customerPhone: phone,
        notes
    };

    try {
        await fetch("/api/cakes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        await syncWithServer();
        showServerToast(`🎂 Заявка на торт №${reqId} сохранена в базе сервера!`);
    } catch (e) {
        state.cakeOrders.unshift({
            ...payload,
            createdAt: "Только что",
            storeName: store.name,
            status: "Новая заявка"
        });
    }

    const box = document.getElementById("customCakeSuccessBox");
    box.innerHTML = `
        <div class="min-order-alert ok">
            <strong>Заявка на индивидуальный торт №${reqId} принята и сохранена на сервере!</strong><br/>
            Повод: ${cakeEvent} · Начинка: ${filling} · Вес: ${weight} кг · Расчетная сумма: <strong>${formatKZT(estimatedPrice)}</strong> · Филиал: ${store.name}.<br/>
            Мастер-кондитер цеха «Азия» свяжется с вами по номеру <strong>${phone}</strong> (WhatsApp) для финального согласования декора.
        </div>
    `;
}

const PROMO_CODES = {
    "АЗИЯ10": { code: "АЗИЯ10", type: "percent", value: 10, label: "Скидка 10% на всю корзину" },
    "ПЕКАРНЯ500": { code: "ПЕКАРНЯ500", type: "fixed", value: 500, minOrder: 3000, label: "Скидка 500 ₸ от 3 000 ₸" },
    "ДОСТАВКА0": { code: "ДОСТАВКА0", type: "free_delivery", value: 0, label: "Бесплатная доставка по Костанаю" }
};

function applyPromoCode(rawCode) {
    const code = String(rawCode || "").trim().toUpperCase();
    if (!code) {
        state.user.promoCode = "";
        updateHeaderSummary();
        renderCartModalBody();
        return;
    }
    if (!PROMO_CODES[code]) {
        showServerToast(`Промокод «${code}» не найден. Доступны: АЗИЯ10, ПЕКАРНЯ500, ДОСТАВКА0`);
        return;
    }
    state.user.promoCode = code;
    showServerToast(`🎉 Применен промокод ${code}: ${PROMO_CODES[code].label}`);
    updateHeaderSummary();
    renderCartModalBody();
}

function calculateCartSummary() {
    const store = getCurrentStore();
    let itemsTotal = 0;
    let itemsCount = 0;
    const detailedItems = [];

    for (const [pidStr, entry] of Object.entries(state.cart)) {
        const pid = Number(pidStr);
        const product = PRODUCTS.find((p) => p.id === pid);
        if (!product) continue;
        const inv = product.inventory[state.currentStoreId];
        const lineTotal = Math.round(entry.quantity * inv.price);
        itemsTotal += lineTotal;
        itemsCount += 1;
        detailedItems.push({
            product,
            inv,
            quantity: entry.quantity,
            lineTotal
        });
    }

    const activePromo = state.user.promoCode ? PROMO_CODES[state.user.promoCode] : null;
    let promoDiscount = 0;
    if (activePromo) {
        if (activePromo.type === "percent") {
            promoDiscount = Math.round(itemsTotal * (activePromo.value / 100));
        } else if (activePromo.type === "fixed" && itemsTotal >= (activePromo.minOrder || 0)) {
            promoDiscount = activePromo.value;
        }
    }

    const isDelivery = state.fulfillmentMode === "delivery";
    const isBelowMinOrder = isDelivery && itemsTotal < store.minOrder;
    const deliveryFee =
        !isDelivery || itemsTotal === 0 || (activePromo && activePromo.type === "free_delivery")
            ? 0
            : itemsTotal >= store.freeDelivery
            ? 0
            : store.deliveryFee;

    const maxBonusAllowed = Math.min(state.user.bonusBalance, Math.floor(Math.max(0, itemsTotal - promoDiscount) * 0.5));
    const bonusDiscount = state.user.useBonuses ? maxBonusAllowed : 0;
    const finalTotal = Math.max(0, itemsTotal - promoDiscount + deliveryFee - bonusDiscount);
    const bonusEarned = Math.round(Math.max(0, itemsTotal - promoDiscount) * 0.03);

    return {
        store,
        detailedItems,
        itemsCount,
        itemsTotal,
        isDelivery,
        isBelowMinOrder,
        deliveryFee,
        promoDiscount,
        activePromo,
        bonusDiscount,
        finalTotal,
        bonusEarned
    };
}

function updateHeaderSummary() {
    const summary = calculateCartSummary();
    document.getElementById("headerCartTotal").textContent = formatKZT(summary.itemsTotal);
    document.getElementById("headerBonusBalance").textContent = formatKZT(state.user.bonusBalance);

    // 1. Живая боковая корзина на десктопе (как в Яндекс Лавке и Самокате)
    const sideCart = document.getElementById("desktopSideCart");
    if (sideCart) {
        const minDiff = Math.max(0, summary.store.minOrder - summary.itemsTotal);
        const freeDiff = Math.max(0, summary.store.freeDelivery - summary.itemsTotal);
        const progressPct = summary.isDelivery
            ? Math.min(100, Math.round((summary.itemsTotal / summary.store.freeDelivery) * 100))
            : 100;

        if (summary.itemsCount === 0) {
            sideCart.innerHTML = `
                <div>
                    <div class="side-cart-header">
                        <h3>Корзина</h3>
                        <span class="side-cart-eta">${summary.isDelivery ? "30–45 мин" : "Самовывоз"}</span>
                    </div>
                    <div style="text-align:center; padding:38px 12px; color:var(--text-muted);">
                        <div style="width:56px; height:56px; border-radius:50%; background:var(--bg); display:flex; align-items:center; justify-content:center; margin:0 auto 12px;">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                        </div>
                        <strong style="display:block; color:var(--text); font-size:14.5px; margin-bottom:4px;">В корзине пока пусто</strong>
                        <span style="font-size:12.5px;">Добавьте горячий хлеб из пекарни, салаты или свежие продукты</span>
                    </div>
                </div>
                <div style="font-size:11.5px; color:var(--text-muted); border-top:1px solid var(--border-subtle); padding-top:12px;">
                    Филиал сборки: <strong style="color:var(--text);">${summary.store.shortName}</strong>
                </div>
            `;
        } else {
            sideCart.innerHTML = `
                <div>
                    <div class="side-cart-header">
                        <h3>Корзина · ${summary.itemsCount}</h3>
                        <span class="side-cart-eta">${summary.isDelivery ? "Доставка 30–45 мин" : "Самовывоз 0 ₸"}</span>
                    </div>

                    <div class="delivery-progress-box">
                        <div class="delivery-progress-text">
                            ${
                                !summary.isDelivery
                                    ? "✓ Бесплатный самовывоз без очереди"
                                    : minDiff > 0
                                    ? `Ещё <strong>${formatKZT(minDiff)}</strong> до мин. суммы доставки`
                                    : freeDiff > 0
                                    ? `Доставка доступна · Ещё <strong>${formatKZT(freeDiff)}</strong> до бесплатной`
                                    : "🎉 У вас бесплатная доставка!"
                            }
                        </div>
                        <div class="delivery-progress-track">
                            <div class="delivery-progress-fill" style="width:${progressPct}%;"></div>
                        </div>
                    </div>

                    <div class="side-cart-items">
                        ${summary.detailedItems
                            .map(
                                ({ product, quantity, lineTotal }) => `
                            <div class="side-cart-row">
                                <img src="${product.image}" alt="" onclick="openProductDetailModal(${product.id})" style="cursor:pointer;" />
                                <div>
                                    <div class="side-cart-item-title">${product.name}</div>
                                    <div class="side-cart-item-meta">
                                        <strong>${formatKZT(lineTotal)}</strong> · ${product.unitType === "weighted" ? formatWeight(quantity) : quantity + " шт"}
                                    </div>
                                </div>
                                <div class="side-cart-mini-qty">
                                    <button onclick="changeCartQty(${product.id}, -1)">−</button>
                                    <span>${product.unitType === "weighted" ? formatWeight(quantity) : quantity}</span>
                                    <button onclick="changeCartQty(${product.id}, 1)">+</button>
                                </div>
                            </div>
                        `
                            )
                            .join("")}
                    </div>
                </div>

                <div style="border-top:1px solid var(--border-subtle); padding-top:12px;">
                    <div style="display:flex; justify-content:space-between; font-size:12px; color:var(--text-secondary); margin-bottom:4px;">
                        <span>Филиал «Азия»:</span>
                        <strong>${summary.store.shortName}</strong>
                    </div>
                    <div style="display:flex; justify-content:space-between; font-size:12px; color:#b45309; font-weight:700; margin-bottom:10px;">
                        <span>Начислим бонусы (3%):</span>
                        <span>+${formatKZT(summary.bonusEarned)}</span>
                    </div>
                    <button class="btn-primary-solid" onclick="openCartModal()">
                        К оформлению · ${formatKZT(summary.itemsTotal)}
                    </button>
                    <button type="button" class="btn-outline" style="width:100%; margin-top:8px; padding:7px 10px; font-size:11.5px; justify-content:center;" onclick="saveCurrentCartAsList()">
                        💾 Сохранить корзину в мои списки
                    </button>
                </div>
            `;
        }
    }

    // 2. Нижняя плавающая панель для планшетов и мобильных экранов
    const mobBadge = document.getElementById("mobileNavCartBadge");
    if (mobBadge) {
        mobBadge.textContent = summary.itemsCount > 0 ? `Корзина (${summary.itemsCount})` : "Корзина";
    }
    const floatingBar = document.getElementById("floatingCartBar");
    if (!floatingBar) return;
    if (summary.itemsCount === 0) {
        floatingBar.classList.remove("has-items");
        floatingBar.style.display = "none";
        return;
    }
    floatingBar.classList.add("has-items");
    floatingBar.style.display = "";
    const minDiff = summary.store.minOrder - summary.itemsTotal;
    floatingBar.innerHTML = `
        <div>
            <strong style="font-size:14px;">В корзине ${summary.itemsCount} поз. · ${formatKZT(summary.itemsTotal)}</strong>
            <div style="font-size:11.5px; color:#cbd5e1;">
                ${
                    summary.isDelivery
                        ? summary.isBelowMinOrder
                            ? `Ещё ${formatKZT(minDiff)} до минимальной суммы доставки`
                            : `Доставка из «${summary.store.shortName}» · Бонусы +${formatKZT(summary.bonusEarned)}`
                        : `Самовывоз из «${summary.store.shortName}»`
                }
            </div>
        </div>
        <button class="btn-cart" onclick="openCartModal()">
            К оплате →
        </button>
    `;
}

// ============================================================================
// МОДАЛЬНОЕ ОКНО КОРЗИНЫ И ОФОРМЛЕНИЯ ЗАКАЗА
// ============================================================================
function openCartModal() {
    state.lastConfirmedOrderMessage = null;
    renderCartModalBody();
    document.getElementById("cartModal").classList.add("open");
}

function closeCartModal() {
    document.getElementById("cartModal").classList.remove("open");
}

function toggleUseBonuses(checked) {
    state.user.useBonuses = checked;
    renderCartModalBody();
}

function selectPaymentMethod(method) {
    state.user.paymentMethod = method;
    renderCartModalBody();
}

async function confirmKaspiDemoPayment(orderId) {
    await updateOrderStatus(orderId, "picked");
    showServerToast(`💳 Оплата заказа #${orderId} через Kaspi Pay успешно подтверждена!`);
    closeCartModal();
}

function renderCartModalBody() {
    const summary = calculateCartSummary();
    const container = document.getElementById("cartModalBody");

    if (state.lastConfirmedOrderMessage) {
        const orderObj = state.orders.find((o) => o.id === state.lastConfirmedOrderId) || state.orders[0];
        const ordTotal = orderObj
            ? orderObj.items.reduce((acc, i) => acc + Math.round(i.actualQty * i.unitPrice), 0) +
              (orderObj.deliveryFee || 0) -
              (orderObj.bonusSpent || 0)
            : 0;

        container.innerHTML = `
            <div style="text-align:center; padding:16px 10px;">
                <h4 style="font-size:21px; margin-bottom:8px; color:var(--brand);">Заказ #${orderObj ? orderObj.id : ""} успешно принят!</h4>
                <p style="font-size:13.5px; color:var(--text-secondary); max-width:540px; margin:0 auto 14px;">
                    ${state.lastConfirmedOrderMessage}
                </p>

                <div class="kaspi-qr-card">
                    <div style="font-size:11.5px; font-weight:800; color:#f14635; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:6px;">
                        Kaspi.kz · Удаленный счет и Kaspi QR
                    </div>
                    <div style="font-size:14px; font-weight:700; margin-bottom:10px;">
                        ИП «ТД АЗИЯ» (БИН 691020300063) · К оплате: <span style="color:#f14635;">${formatKZT(ordTotal)}</span>
                    </div>
                    <div style="width:136px; height:136px; margin:0 auto 10px; background:#fff; padding:10px; border-radius:14px; border:1px solid #fecaca; display:flex; align-items:center; justify-content:center;">
                        <svg viewBox="0 0 100 100" width="116" height="116" fill="#14171f">
                            <rect x="5" y="5" width="28" height="28" rx="4" fill="none" stroke="#f14635" stroke-width="6"/>
                            <rect x="13" y="13" width="12" height="12" rx="2" fill="#f14635"/>
                            <rect x="67" y="5" width="28" height="28" rx="4" fill="none" stroke="#f14635" stroke-width="6"/>
                            <rect x="75" y="13" width="12" height="12" rx="2" fill="#f14635"/>
                            <rect x="5" y="67" width="28" height="28" rx="4" fill="none" stroke="#f14635" stroke-width="6"/>
                            <rect x="13" y="75" width="12" height="12" rx="2" fill="#f14635"/>
                            <rect x="42" y="10" width="8" height="8"/><rect x="54" y="18" width="8" height="14"/>
                            <rect x="40" y="40" width="20" height="20" rx="4" fill="#f14635"/>
                            <rect x="10" y="42" width="18" height="8"/><rect x="70" y="44" width="20" height="8"/>
                            <rect x="42" y="68" width="10" height="22"/><rect x="64" y="68" width="26" height="10"/>
                            <rect x="74" y="82" width="18" height="12"/>
                        </svg>
                    </div>
                    <div style="font-size:12px; color:var(--text-secondary);">
                        Счет отправлен в приложение Kaspi.kz на номер <strong>${state.user.phone}</strong>
                    </div>
                    <button class="kaspi-pay-btn" onclick="confirmKaspiDemoPayment('${orderObj ? orderObj.id : ""}')">
                        Подтвердить оплату в Kaspi.kz (${formatKZT(ordTotal)})
                    </button>
                </div>

                <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-top:14px;">
                    <button class="btn-outline" onclick="closeCartModal(); switchPage('picker');">
                        Открыть терминал сборщика
                    </button>
                    <button class="btn-outline" onclick="closeCartModal()">Вернуться к витрине</button>
                </div>
            </div>
        `;
        return;
    }

    if (summary.detailedItems.length === 0) {
        container.innerHTML = `
            <div style="text-align:center; padding:32px 14px;">
                <p style="font-size:15px; font-weight:600; color:var(--text); max-width:480px; margin:0 auto 18px;">
                    В вашей корзине пока пусто. Загляните в раздел «Собственная пекарня» за горячим хлебом или выберите готовые блюда из нашей кулинарии!
                </p>
                <button class="btn-primary-solid" style="max-width:260px;" onclick="closeCartModal(); selectCategory('bakery');">
                    Перейти в «Собственную пекарню»
                </button>
            </div>
        `;
        return;
    }

    const minDiff = summary.store.minOrder - summary.itemsTotal;
    const freeDiff = summary.store.freeDelivery - summary.itemsTotal;

    container.innerHTML = `
        <div class="min-order-alert ${summary.isBelowMinOrder ? "warn" : "ok"}">
            ${
                summary.isDelivery
                    ? summary.isBelowMinOrder
                        ? `Минимальная сумма для курьерской доставки — ${formatKZT(summary.store.minOrder)}. Добавьте товаров ещё на ${formatKZT(minDiff)} или выберите бесплатный Самовывоз (Click & Collect) из «${summary.store.shortName}».`
                        : freeDiff > 0
                        ? `Сборка в филиале «${summary.store.shortName}». До бесплатной доставки осталось ${formatKZT(freeDiff)}!`
                        : `Бесплатная доставка по г. Костанай из филиала «${summary.store.shortName}»!`
                    : `Самовывоз (Click & Collect) без очереди из филиала «${summary.store.name}» (${summary.store.address}). Сборка бесплатно (от 30 минут)!`
            }
        </div>

        <div style="margin-bottom:16px; border:1px solid var(--border); border-radius:var(--radius-md); overflow:hidden;">
            ${summary.detailedItems
                .map(
                    ({ product, inv, quantity, lineTotal }) => `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 14px; border-bottom:1px solid var(--border); gap:10px;">
                    <div>
                        <strong style="font-size:14px;">${product.name}</strong>
                        <div style="font-size:12px; color:var(--text-muted);">
                            ${formatKZT(inv.price)} / ${product.unitType === "weighted" ? "1 кг (весовой)" : "1 шт"}
                            ${product.isOwnProduction ? " · Собственное производство «Азия»" : ""}
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <div class="qty-control" style="min-width:136px;">
                            <button class="qty-btn" onclick="changeCartQty(${product.id}, -1); renderCartModalBody();">−</button>
                            <span class="qty-value">${product.unitType === "weighted" ? formatWeight(quantity) : quantity + " шт"}</span>
                            <button class="qty-btn" onclick="changeCartQty(${product.id}, 1); renderCartModalBody();">+</button>
                        </div>
                        <strong style="min-width:75px; text-align:right;">${formatKZT(lineTotal)}</strong>
                    </div>
                </div>
            `
                )
                .join("")}
        </div>

        <div style="font-size:12.5px; color:var(--brand-dark); background:var(--brand-soft); border:1px solid var(--brand-border); padding:10px 14px; border-radius:10px; margin-bottom:16px;">
            <strong>Товарное соседство и термоупаковка:</strong> горячий хлеб и кулинария, заморозка, охлажденные продукты и бытовая химия упаковываются в отдельные пакеты.
        </div>

        <!-- Прикассовая полка: Не забудьте добавить к заказу -->
        <div style="background:var(--bg); border:1px solid var(--border); border-radius:14px; padding:12px 14px; margin-bottom:16px;">
            <div style="font-size:12.5px; font-weight:800; color:var(--text); margin-bottom:8px;">
                🥖 Не забудьте добавить к заказу (популярные товары первой необходимости):
            </div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(175px, 1fr)); gap:8px;">
                ${[201, 205, 215, 227, 203, 229]
                    .filter((pid) => !state.cart[pid])
                    .slice(0, 3)
                    .map((pid) => {
                        const up = PRODUCTS.find((item) => item.id === pid);
                        if (!up || !up.inventory[state.currentStoreId]) return "";
                        const upInv = up.inventory[state.currentStoreId];
                        return `
                            <div style="background:#fff; border:1px solid var(--border); border-radius:10px; padding:8px 10px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
                                <div style="display:flex; align-items:center; gap:8px; min-width:0;">
                                    <img src="${up.image}" alt="" style="width:36px; height:36px; border-radius:8px; object-fit:cover; flex-shrink:0;" />
                                    <div style="min-width:0;">
                                        <div style="font-size:11.5px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${up.name}</div>
                                        <div style="font-size:12px; font-weight:800; color:var(--brand);">${formatKZT(upInv.price)}</div>
                                    </div>
                                </div>
                                <button type="button" class="step-btn" style="padding:5px 9px; flex-shrink:0;" onclick="changeCartQty(${up.id}, 1); renderCartModalBody();">
                                    +
                                </button>
                            </div>
                        `;
                    })
                    .join("")}
            </div>
        </div>

        <div class="form-grid">
            <div class="form-group">
                <label>Способ получения</label>
                <select onchange="setFulfillmentMode(this.value); renderCartModalBody();">
                    <option value="delivery" ${summary.isDelivery ? "selected" : ""}>Доставка до двери (09:00–21:30)</option>
                    <option value="pickup" ${!summary.isDelivery ? "selected" : ""}>Самовывоз из 1 из 6 филиалов (от 30 мин)</option>
                </select>
            </div>
            <div class="form-group">
                <label>Интервал доставки / самовывоза</label>
                <select onchange="state.user.deliverySlot = this.value">
                    <option value="Сегодня, 11:30–12:30">Ближайший: 11:30–12:30</option>
                    <option value="Сегодня, 13:00–15:00">Дневной: 13:00–15:00</option>
                    <option value="Сегодня, 18:00–20:00">Вечерний: 18:00–20:00</option>
                </select>
            </div>
            ${
                summary.isDelivery
                    ? `
                <div class="form-group full">
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:4px;">
                        <label style="margin:0;">Адрес доставки в г. Костанай (ближайший филиал: ${summary.store.shortName})</label>
                        <div style="display:flex; gap:6px; flex-wrap:wrap;">
                            ${(state.user.savedAddresses || [])
                                .map(
                                    (a) => `
                                <button type="button" class="step-btn" style="padding:2px 8px; font-size:11px;" onclick="selectSavedAddress('${a.id}'); renderCartModalBody();">
                                    📍 ${a.label}
                                </button>
                            `
                                )
                                .join("")}
                        </div>
                    </div>
                    <input type="text" value="${state.user.address}" oninput="state.user.address = this.value" />
                </div>
                <div class="form-group full">
                    <label>Пожелания для курьера</label>
                    <input type="text" id="courierNoteInput" value="${state.user.courierNote || "Позвонить за 10 минут до приезда"}" oninput="state.user.courierNote = this.value" placeholder="Код домофона, этаж, комментарий курьеру..." />
                </div>
            `
                    : `
                <div class="form-group full">
                    <label>Филиал самовывоза (Click & Collect)</label>
                    <input type="text" value="${summary.store.name} — ${summary.store.address}" disabled />
                </div>
            `
            }
            <div class="form-group full">
                <label>Согласование весовых позиций и замен со сборщиком</label>
                <select onchange="state.user.weightPolicy = this.value">
                    <option value="call_me">Позвонить или написать в WhatsApp для согласования</option>
                    <option value="replace_similar">Подобрать свежий аналог без звонка</option>
                    <option value="remove_item">Убрать отсутствующую позицию</option>
                </select>
            </div>
        </div>

        <div style="background:#fffbeb; border:1px solid #fde68a; padding:12px 16px; border-radius:12px; margin-bottom:14px; display:flex; justify-content:space-between; align-items:center;">
            <div>
                <strong style="font-size:13.5px; color:#92400e;">Бонусная карта «Азия» № ${state.user.cardNumber}</strong>
                <div style="font-size:12px; color:#b45309;">
                    Доступно: <strong>${formatKZT(state.user.bonusBalance)}</strong> · Начислим за заказ: <strong>+${formatKZT(summary.bonusEarned)}</strong>
                </div>
            </div>
            <label style="font-size:13px; font-weight:700; color:#92400e; cursor:pointer; display:flex; align-items:center; gap:6px;">
                <input type="checkbox" ${state.user.useBonuses ? "checked" : ""} onchange="toggleUseBonuses(this.checked)" />
                Списать бонусы
            </label>
        </div>

        <div style="background:var(--bg); border:1px solid var(--border); padding:12px 14px; border-radius:12px; margin-bottom:16px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
                <strong style="font-size:13px;">Промокод на скидку:</strong>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button type="button" class="step-btn ${state.user.promoCode === "АЗИЯ10" ? "active" : ""}" style="padding:4px 10px;" onclick="applyPromoCode('АЗИЯ10')">АЗИЯ10 (−10%)</button>
                    <button type="button" class="step-btn ${state.user.promoCode === "ПЕКАРНЯ500" ? "active" : ""}" style="padding:4px 10px;" onclick="applyPromoCode('ПЕКАРНЯ500')">ПЕКАРНЯ500 (−500 ₸)</button>
                    <button type="button" class="step-btn ${state.user.promoCode === "ДОСТАВКА0" ? "active" : ""}" style="padding:4px 10px;" onclick="applyPromoCode('ДОСТАВКА0')">ДОСТАВКА0</button>
                    ${state.user.promoCode ? `<button type="button" class="step-btn" style="padding:4px 8px; color:var(--danger);" onclick="applyPromoCode('')">Сбросить ✕</button>` : ""}
                </div>
            </div>
            <div style="display:flex; gap:8px;">
                <input type="text" id="promoCodeInput" value="${state.user.promoCode || ""}" placeholder="Введите промокод (например, АЗИЯ10)" style="flex:1; padding:8px 12px; border:1px solid var(--border); border-radius:10px; font-size:13px; font-weight:700;" />
                <button type="button" class="btn-outline" style="padding:8px 14px; font-size:12.5px;" onclick="applyPromoCode(document.getElementById('promoCodeInput').value)">Применить</button>
            </div>
        </div>

        <label style="font-size:12px; font-weight:700; color:var(--text-secondary);">Способ оплаты</label>
        <div class="payment-methods">
            <div class="pay-option ${state.user.paymentMethod === "kaspi_pay" ? "active" : ""}" onclick="selectPaymentMethod('kaspi_pay')">
                <div>
                    <div>Kaspi QR / Счет в Kaspi.kz</div>
                    <small style="color:var(--text-muted); font-weight:400;">Онлайн после взвешивания или при получении</small>
                </div>
            </div>
            <div class="pay-option ${state.user.paymentMethod === "halyk_epay" ? "active" : ""}" onclick="selectPaymentMethod('halyk_epay')">
                <div>
                    <div>Visa / Mastercard онлайн</div>
                    <small style="color:var(--text-muted); font-weight:400;">Или через POS-терминал курьера</small>
                </div>
            </div>
            <div class="pay-option ${state.user.paymentMethod === "card_on_delivery" ? "active" : ""}" onclick="selectPaymentMethod('card_on_delivery')">
                <div>Apple Pay / Google Pay / Samsung Pay</div>
            </div>
            <div class="pay-option ${state.user.paymentMethod === "cash_on_delivery" ? "active" : ""}" onclick="selectPaymentMethod('cash_on_delivery')">
                <div>Наличными (с фискальным чеком)</div>
            </div>
            <div class="pay-option ${state.user.paymentMethod === "b2b_invoice" ? "active" : ""}" onclick="selectPaymentMethod('b2b_invoice')">
                <div>
                    <div>🏢 Счет на оплату для ЮЛ / ИП</div>
                    <small style="color:var(--text-muted); font-weight:400;">Безнал с НДС 12% + ЭСФ и АВР</small>
                </div>
            </div>
        </div>

        ${
            state.user.paymentMethod === "b2b_invoice"
                ? `
            <div style="background:#EFF6FF; border:1.5px solid #BFDBFE; border-radius:14px; padding:14px 16px; margin-bottom:16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                    <div>
                        <strong style="font-size:13.5px; color:#1E40AF;">🏢 Реквизиты организации / ИП для выставления Счета и ЭСФ</strong>
                        <div style="font-size:11.5px; color:#1E3A8A;">Поставщик: ИП «ТД АЗИЯ» (БИН 691020300063, плательщик НДС 12% с 01.10.2022)</div>
                    </div>
                    <button type="button" class="btn-outline" style="padding:6px 12px; font-size:12px; background:#fff;" onclick="printB2bInvoice()">
                        🖨 Сформировать и распечатать Счет на оплату
                    </button>
                </div>
                <div class="form-grid">
                    <div class="form-group">
                        <label>БИН / ИИН покупателя</label>
                        <input type="text" id="b2bBinInput" value="${state.user.b2bBin || "180440021954"}" oninput="state.user.b2bBin = this.value" placeholder="12 цифр БИН/ИИН" />
                    </div>
                    <div class="form-group">
                        <label>Наименование ТОО / ИП / Организации</label>
                        <input type="text" id="b2bCompanyInput" value="${state.user.b2bCompany || "ТОО «Костанай Агро Сервис»"}" oninput="state.user.b2bCompany = this.value" placeholder="Название компании" />
                    </div>
                </div>
            </div>
        `
                : ""
        }

        <div style="background:var(--bg); padding:16px; border-radius:var(--radius-md); margin-bottom:16px; font-size:14px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
                <span>Товары (${summary.itemsCount} поз., ориентировочный вес):</span>
                <strong>${formatKZT(summary.itemsTotal)}</strong>
            </div>
            ${
                summary.promoDiscount > 0
                    ? `<div style="display:flex; justify-content:space-between; margin-bottom:6px; color:var(--brand); font-weight:700;">
                        <span>Промокод (${summary.activePromo.code}):</span>
                        <strong>−${formatKZT(summary.promoDiscount)}</strong>
                       </div>`
                    : ""
            }
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
                <span>Доставка (${summary.isDelivery ? summary.store.shortName : "Самовывоз — бесплатно"}):</span>
                <strong>${formatKZT(summary.deliveryFee)}</strong>
            </div>
            ${
                summary.bonusDiscount > 0
                    ? `<div style="display:flex; justify-content:space-between; margin-bottom:6px; color:#b45309;">
                        <span>Списано бонусов:</span>
                        <strong>−${formatKZT(summary.bonusDiscount)}</strong>
                       </div>`
                    : ""
            }
            <div style="display:flex; justify-content:space-between; font-size:18px; font-weight:800; padding-top:8px; border-top:1px solid var(--border);">
                <span>Итоговая сумма (ориентировочно):</span>
                <span style="color:var(--brand);">${formatKZT(summary.finalTotal)}</span>
            </div>
        </div>

        <button class="btn-primary-solid"
                ${summary.isBelowMinOrder ? "disabled style='opacity:0.5; cursor:not-allowed;'" : ""}
                onclick="submitOrder()">
            Оформить заказ (${formatKZT(summary.finalTotal)})
        </button>
    `;
}

async function submitOrder() {
    const summary = calculateCartSummary();
    if (summary.isBelowMinOrder) return;

    const newOrderId = `AZ-20261107-0${Math.floor(482 + Math.random() * 500)}`;
    const orderItems = summary.detailedItems.map(({ product, inv, quantity }) => ({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        unitType: product.unitType,
        unitPrice: inv.price,
        orderedQty: quantity,
        actualQty: quantity
    }));

    const orderPayload = {
        id: newOrderId,
        createdAt: "Только что",
        storeId: state.currentStoreId,
        customerName: state.user.name,
        customerPhone: state.user.phone,
        fulfillment: state.fulfillmentMode,
        address: summary.isDelivery
            ? `г. Костанай, ${state.user.address} (филиал: ${summary.store.shortName})`
            : `Самовывоз: ${summary.store.name} (${summary.store.address})`,
        deliverySlot: state.user.deliverySlot,
        weightPolicy: state.user.weightPolicy,
        status: "new",
        paymentMethod:
            state.user.paymentMethod === "kaspi_pay"
                ? "Kaspi QR / Удаленный счет в Kaspi.kz"
                : state.user.paymentMethod === "halyk_epay"
                ? "Банковская карта (Visa/Mastercard)"
                : state.user.paymentMethod === "card_on_delivery"
                ? "Apple Pay / Google Pay / Samsung Pay"
                : "Наличными (с фискальным чеком)",
        bonusSpent: summary.bonusDiscount,
        deliveryFee: summary.deliveryFee,
        items: orderItems
    };

    try {
        await fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(orderPayload)
        });
        await syncWithServer();
        showServerToast(`✅ Заказ №${newOrderId} сохранен в серверной БД и передан на сборку!`);
    } catch (e) {
        state.orders.unshift(orderPayload);
    }

    if (summary.bonusDiscount > 0) {
        state.user.bonusBalance -= summary.bonusDiscount;
        state.user.bonusHistory.unshift({
            id: `BH-${Math.floor(200 + Math.random() * 800)}`,
            date: "Только что",
            title: `Списание бонусов при оплате заказа #${newOrderId}`,
            branch: summary.store.shortName,
            amount: -summary.bonusDiscount,
            type: "spend"
        });
    }
    state.user.bonusBalance += summary.bonusEarned;
    state.user.monthlySpend = (state.user.monthlySpend || 34800) + summary.finalTotal;
    if (summary.bonusEarned > 0) {
        state.user.bonusHistory.unshift({
            id: `BH-${Math.floor(200 + Math.random() * 800)}`,
            date: "Только что",
            title: `Начислен кешбэк за онлайн-заказ #${newOrderId}`,
            branch: summary.store.shortName,
            amount: summary.bonusEarned,
            type: "earn"
        });
    }
    state.user.useBonuses = false;
    state.cart = {};

    state.lastConfirmedOrderId = newOrderId;
    state.lastConfirmedOrderMessage = `Спасибо за заказ №${newOrderId}! Ваш заказ сохранен на сервере и передан на сборку в супермаркет «Азия» (${summary.store.shortName}). Остатки товаров на складе филиала автоматически обновлены.`;

    renderFeaturedWeightedCard();
    renderCatalog();
    updateHeaderSummary();
    renderLiveOrderTracker();
    renderPickerView();
    renderAdminPanel();
    renderProfileModalBody();
    renderCartModalBody();
}

// ============================================================================
// ПОЛНОЦЕННЫЙ ЛИЧНЫЙ КАБИНЕТ ПОКУПАТЕЛЯ «АЗИЯ КЛУБ» (6 РАЗДЕЛОВ)
// ============================================================================
function getUserTierInfo() {
    const spend = state.user.monthlySpend || 34800;
    if (spend >= 50000) {
        return {
            name: "Золотой статус «Друг Азии»",
            rate: 7,
            nextName: null,
            nextTarget: 50000,
            progressPct: 100
        };
    }
    if (spend >= 20000) {
        return {
            name: "Серебряный статус «Азия Клуб»",
            rate: 5,
            nextName: "Золотой статус (7% кешбэк)",
            nextTarget: 50000,
            progressPct: Math.min(100, Math.round((spend / 50000) * 100))
        };
    }
    return {
        name: "Стандарт «Азия Клуб»",
        rate: 3,
        nextName: "Серебряный статус (5% кешбэк)",
        nextTarget: 20000,
        progressPct: Math.min(100, Math.round((spend / 20000) * 100))
    };
}

function openProfileModal(tabCode) {
    if (tabCode) state.user.profileTab = tabCode;
    renderProfileModalBody();
    document.getElementById("profileModal").classList.add("open");
}

function closeProfileModal() {
    document.getElementById("profileModal").classList.remove("open");
}

function setProfileTab(tabCode) {
    state.user.profileTab = tabCode;
    renderProfileModalBody();
}

function setProfileOrdersFilter(filterCode) {
    state.user.ordersFilter = filterCode;
    renderProfileModalBody();
}

function toggleBarcodeFullscreen() {
    state.user.showFullBarcode = !state.user.showFullBarcode;
    renderProfileModalBody();
}

function selectFavoriteCategory(catId) {
    state.user.favoriteCategory = catId;
    const cat = CATEGORIES.find((c) => c.id === catId);
    showServerToast(`✨ Любимая категория месяца (+10% кешбэк): «${cat ? cat.name : catId}»`);
    renderProfileModalBody();
}

function rateOrderStars(orderId, stars) {
    state.user.orderRatings[orderId] = stars;
    showServerToast(`⭐ Спасибо! Ваша оценка заказа #${orderId} (${stars} из 5) передана управляющему филиала.`);
    renderProfileModalBody();
}

function addAllFavoritesToCart() {
    const favIds = Object.keys(state.favorites).filter((id) => state.favorites[id]);
    if (favIds.length === 0) {
        showServerToast("В избранном пока нет товаров");
        return;
    }
    let addedCount = 0;
    favIds.forEach((idStr) => {
        const product = PRODUCTS.find((p) => p.id === Number(idStr));
        if (product) {
            const stepGrams = product.unitType === "weighted" ? product.defaultStepGrams || 500 : null;
            const qty = product.unitType === "weighted" ? stepGrams / 1000 : 1;
            state.cart[product.id] = { quantity: qty, stepGrams };
            addedCount++;
        }
    });
    renderFeaturedWeightedCard();
    renderCatalog();
    updateHeaderSummary();
    renderProfileModalBody();
    showServerToast(`🛒 Все избранные товары (${addedCount} поз.) добавлены в корзину!`);
}

function selectDefaultAddress(addrId) {
    state.user.savedAddresses.forEach((a) => {
        a.isDefault = a.id === addrId;
        if (a.isDefault) {
            state.user.address = `${a.street}${a.entrance ? `, подъезд ${a.entrance}` : ""}${a.floor ? `, эт. ${a.floor}` : ""}`;
            if (a.storeId && a.storeId !== state.currentStoreId) {
                changeStore(a.storeId);
            }
        }
    });
    showServerToast("📍 Основной адрес доставки и филиал сборки обновлены!");
    updateHeaderSummary();
    renderProfileModalBody();
}

function deleteSavedAddress(addrId) {
    state.user.savedAddresses = state.user.savedAddresses.filter((a) => a.id !== addrId);
    renderProfileModalBody();
}

function addNewSavedAddress(event) {
    event.preventDefault();
    const label = document.getElementById("newAddrLabel").value.trim() || "Адрес в Костанае";
    const street = document.getElementById("newAddrStreet").value.trim();
    const entrance = document.getElementById("newAddrEntrance").value.trim();
    const floor = document.getElementById("newAddrFloor").value.trim();
    const intercom = document.getElementById("newAddrIntercom").value.trim();
    const storeId = Number(document.getElementById("newAddrStoreId").value) || 1;
    const comment = document.getElementById("newAddrComment").value.trim();
    if (!street) return;

    const newId = `addr-${Date.now()}`;
    state.user.savedAddresses.forEach((a) => (a.isDefault = false));
    state.user.savedAddresses.unshift({
        id: newId,
        label,
        street,
        entrance,
        floor,
        intercom,
        storeId,
        comment,
        isDefault: true
    });
    state.user.address = street;
    changeStore(storeId);
    showServerToast(`📍 Адрес «${label}» сохранен и выбран как основной!`);
    renderProfileModalBody();
}

function sendOtpCodeDemo() {
    const phoneInput = document.getElementById("profileAuthPhoneInput");
    if (phoneInput && phoneInput.value.trim()) {
        state.user.phone = phoneInput.value.trim();
    }
    state.user.otpGeneratedCode = String(Math.floor(1000 + Math.random() * 9000));
    state.user.otpStep = true;
    showServerToast(`📲 Проверочный код WhatsApp / SMS для ${state.user.phone}: ${state.user.otpGeneratedCode}`);
    renderProfileModalBody();
}

function verifyOtpCodeDemo() {
    const codeInput = document.getElementById("profileOtpCodeInput");
    const entered = codeInput ? codeInput.value.trim() : "";
    if (!entered) {
        showServerToast("Введите 4-значный код из сообщения");
        return;
    }
    state.user.isAuthenticated = true;
    state.user.otpStep = false;
    showServerToast(`✅ Номер ${state.user.phone} успешно подтвержден! Бонусная карта синхронизирована.`);
    updateHeaderSummary();
    renderProfileModalBody();
}

function saveUserProfileSettings(event) {
    event.preventDefault();
    const nameEl = document.getElementById("profNameInput");
    const phoneEl = document.getElementById("profPhoneInput");
    const emailEl = document.getElementById("profEmailInput");
    const birthEl = document.getElementById("profBirthInput");
    const weightPolEl = document.getElementById("profWeightPolicySelect");

    if (nameEl) state.user.name = nameEl.value.trim() || state.user.name;
    if (phoneEl) state.user.phone = phoneEl.value.trim() || state.user.phone;
    if (emailEl) state.user.email = emailEl.value.trim();
    if (birthEl) state.user.birthDate = birthEl.value;
    if (weightPolEl) state.user.weightPolicy = weightPolEl.value;

    state.user.notifications.whatsappStatus = Boolean(document.getElementById("notifWhatsapp")?.checked);
    state.user.notifications.hotBreadPush = Boolean(document.getElementById("notifHotBread")?.checked);
    state.user.notifications.ecoPackaging = Boolean(document.getElementById("notifEco")?.checked);

    try {
        localStorage.setItem(
            "asiya_user_profile_v1",
            JSON.stringify({
                name: state.user.name,
                phone: state.user.phone,
                email: state.user.email,
                birthDate: state.user.birthDate,
                favoriteCategory: state.user.favoriteCategory
            })
        );
    } catch (e) {}

    updateHeaderSummary();
    renderProfileModalBody();
    showServerToast("✅ Личные данные и настройки профиля сохранены!");
}

function transferGiftBonuses(event) {
    event.preventDefault();
    const recipientPhone = document.getElementById("giftBonusPhone")?.value.trim();
    const amount = Number(document.getElementById("giftBonusAmount")?.value || 0);
    if (!recipientPhone || amount <= 0) return;
    if (amount > state.user.bonusBalance) {
        showServerToast("Недостаточно бонусов на карте для перевода");
        return;
    }
    state.user.bonusBalance -= amount;
    state.user.bonusHistory.unshift({
        id: `BH-${Math.floor(200 + Math.random() * 800)}`,
        date: "Только что",
        title: `Перевод бонусов близким на номер ${recipientPhone}`,
        branch: "Азия Клуб Онлайн",
        amount: -amount,
        type: "spend"
    });
    updateHeaderSummary();
    renderProfileModalBody();
    showServerToast(`🎁 ${formatKZT(amount)} бонусов успешно отправлены пользователю ${recipientPhone}!`);
}

function repeatOrderInOneClick(orderId) {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;

    state.cart = {};
    order.items.forEach((item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        if (product) {
            state.cart[item.productId] = {
                quantity: item.orderedQty,
                stepGrams: product.unitType === "weighted" ? product.defaultStepGrams : null
            };
        }
    });

    closeProfileModal();
    renderFeaturedWeightedCard();
    renderCatalog();
    updateHeaderSummary();
    openCartModal();
}

function buildProfileCabinetHtml() {
    const tier = getUserTierInfo();
    const favCatObj = CATEGORIES.find((c) => c.id === state.user.favoriteCategory) || CATEGORIES[1];
    const favProductIds = Object.keys(state.favorites).filter((id) => state.favorites[id]);
    const favProducts = PRODUCTS.filter((p) => state.favorites[p.id]);
    const activeTab = state.user.profileTab || "overview";

    const headerTierEl = document.getElementById("headerBonusTierLabel");
    if (headerTierEl) headerTierEl.textContent = `Азия Клуб · ${tier.rate}%`;
    const headerProfLabel = document.getElementById("headerProfileBtnLabel");
    if (headerProfLabel) headerProfLabel.textContent = state.user.name.split(" ")[0] || "Кабинет";

    let tabContentHtml = "";

    // ------------------------------------------------------------------------
    // ВКЛАДКА 1: ОБЗОР И КЛУБНАЯ КАРТА «АЗИЯ КЛУБ»
    // ------------------------------------------------------------------------
    if (activeTab === "overview") {
        tabContentHtml = `
            <div class="loyalty-card-grid">
                <div class="asiya-club-plastic">
                    <div>
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                            <span style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.08em; background:rgba(255,255,255,0.16); padding:4px 10px; border-radius:99px;">
                                Клубная карта · 6 супермаркетов Костаная
                            </span>
                            <span style="font-size:12px; font-weight:700; color:#fde68a;">★ ${tier.name}</span>
                        </div>
                        <div style="margin:14px 0 4px; font-size:12px; opacity:0.8;">Доступный баланс бонусов (1 бонус = 1 ₸):</div>
                        <div style="font-size:34px; font-weight:900; letter-spacing:-0.03em; line-height:1.1;">
                            ${formatKZT(state.user.bonusBalance)}
                        </div>
                        <div style="font-size:14px; letter-spacing:0.12em; opacity:0.9; margin-top:8px; font-weight:700;">
                            ${state.user.cardNumber} · ${state.user.name}
                        </div>
                    </div>

                    <div class="barcode-box" onclick="toggleBarcodeFullscreen()" style="cursor:pointer;" title="Нажмите, чтобы увеличить штрихкод для кассы">
                        <div>
                            <div style="font-size:11px; font-weight:800; text-transform:uppercase; color:var(--brand-dark);">
                                Штрихкод для кассы и КСО
                            </div>
                            <div style="font-size:11.5px; color:var(--text-secondary);">
                                Покажите на кассе в любом из 6 филиалов «Азия»
                            </div>
                        </div>
                        <svg width="${state.user.showFullBarcode ? "220" : "135"}" height="${state.user.showFullBarcode ? "64" : "38"}" viewBox="0 0 160 44" fill="#14171f">
                            <rect x="2" y="2" width="3" height="40"/><rect x="7" y="2" width="1.5" height="40"/><rect x="11" y="2" width="4" height="40"/>
                            <rect x="18" y="2" width="2" height="40"/><rect x="22" y="2" width="5" height="40"/><rect x="30" y="2" width="1.5" height="40"/>
                            <rect x="34" y="2" width="3" height="40"/><rect x="40" y="2" width="2" height="40"/><rect x="45" y="2" width="4" height="40"/>
                            <rect x="52" y="2" width="1.5" height="40"/><rect x="56" y="2" width="3" height="40"/><rect x="62" y="2" width="5" height="40"/>
                            <rect x="70" y="2" width="2" height="40"/><rect x="74" y="2" width="1.5" height="40"/><rect x="78" y="2" width="4" height="40"/>
                            <rect x="85" y="2" width="3" height="40"/><rect x="91" y="2" width="2" height="40"/><rect x="96" y="2" width="5" height="40"/>
                            <rect x="104" y="2" width="1.5" height="40"/><rect x="108" y="2" width="3" height="40"/><rect x="114" y="2" width="4" height="40"/>
                            <rect x="121" y="2" width="2" height="40"/><rect x="126" y="2" width="1.5" height="40"/><rect x="130" y="2" width="5" height="40"/>
                            <rect x="138" y="2" width="2" height="40"/><rect x="143" y="2" width="3" height="40"/><rect x="149" y="2" width="1.5" height="40"/>
                            <rect x="153" y="2" width="4" height="40"/>
                        </svg>
                    </div>
                </div>

                <div class="tier-progress-card">
                    <div>
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                            <span style="font-size:11.5px; font-weight:800; color:var(--brand-dark); text-transform:uppercase;">Уровень лояльности</span>
                            <span style="font-size:12.5px; font-weight:800; color:var(--brand);">Базовый кешбэк ${tier.rate}%</span>
                        </div>
                        <h4 style="font-size:17px; margin-bottom:6px;">${tier.name}</h4>
                        <p style="font-size:12.5px; color:var(--text-secondary); margin-bottom:12px;">
                            Покупки за месяц: <strong>${formatKZT(state.user.monthlySpend)}</strong>.
                            ${
                                tier.nextName
                                    ? `До уровня «${tier.nextName}» осталось <strong>${formatKZT(tier.nextTarget - state.user.monthlySpend)}</strong>.`
                                    : "Вы достигли максимального привилегированного уровня сети «Азия»!"
                            }
                        </p>
                        <div class="delivery-progress-track" style="height:8px; margin-bottom:12px;">
                            <div class="delivery-progress-fill" style="width:${tier.progressPct}%;"></div>
                        </div>
                        <div style="background:#ffffff; border:1px solid var(--border); border-radius:12px; padding:10px 12px; font-size:12.5px;">
                            <div style="color:var(--text-muted); font-size:11px; font-weight:700; text-transform:uppercase;">Любимая категория месяца (+10% кешбэк):</div>
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
                                <strong>${favCatObj.name}</strong>
                                <span style="color:var(--brand); font-weight:800;">Активна ✓</span>
                            </div>
                        </div>
                    </div>

                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; pt:8px;">
                        <span style="font-size:12px; color:var(--text-secondary);">Оплата бонусами до <strong>50%</strong> чека</span>
                        <button class="btn-outline" style="font-size:12px; padding:6px 12px;" onclick="setProfileTab('bonuses')">
                            История начислений →
                        </button>
                    </div>
                </div>
            </div>

            <div class="cabinet-kpi-strip">
                <div class="cabinet-kpi-box">
                    <span style="font-size:12px; color:var(--text-muted);">Мои заказы на сайте</span>
                    <strong>${state.orders.length} зак.</strong>
                    <span style="font-size:11.5px; color:var(--brand); font-weight:700; cursor:pointer;" onclick="setProfileTab('orders')">Перейти к заказам →</span>
                </div>
                <div class="cabinet-kpi-box">
                    <span style="font-size:12px; color:var(--text-muted);">Избранные товары</span>
                    <strong>${favProductIds.length} тов.</strong>
                    <span style="font-size:11.5px; color:var(--brand); font-weight:700; cursor:pointer;" onclick="setProfileTab('favorites')">Собрать в корзину →</span>
                </div>
                <div class="cabinet-kpi-box">
                    <span style="font-size:12px; color:var(--text-muted);">Мои адреса в Костанае</span>
                    <strong>${state.user.savedAddresses.length} адр.</strong>
                    <span style="font-size:11.5px; color:var(--brand); font-weight:700; cursor:pointer;" onclick="setProfileTab('addresses')">Управлять адресами →</span>
                </div>
                <div class="cabinet-kpi-box">
                    <span style="font-size:12px; color:var(--text-muted);">Скидка в День рождения</span>
                    <strong style="color:#b45309;">−15% на торты</strong>
                    <span style="font-size:11.5px; color:var(--text-secondary);">Кондитерский цех «Азия»</span>
                </div>
            </div>

            <div style="background:var(--bg); border:1px solid var(--border); border-radius:18px; padding:16px 18px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                    <div>
                        <h4 style="font-size:15px; margin:0;">Выберите любимую категорию месяца (повышенный кешбэк 10%)</h4>
                        <span style="font-size:12px; color:var(--text-muted);">Начисляем 10% бонусами на выбранный отдел во всех 6 супермаркетах и онлайн</span>
                    </div>
                </div>
                <div class="fav-category-grid">
                    ${CATEGORIES.filter((c) => ["bakery", "confectionery", "culinary", "semi_finished", "fruits_veg", "dairy"].includes(c.id))
                        .map(
                            (cat) => `
                        <div class="fav-cat-card ${state.user.favoriteCategory === cat.id ? "selected" : ""}"
                             onclick="selectFavoriteCategory('${cat.id}')">
                            <img src="${cat.thumb}" alt="" style="width:38px; height:38px; border-radius:10px; object-fit:cover; flex-shrink:0;" />
                            <div>
                                <div style="font-size:12.5px; font-weight:700; line-height:1.2;">${cat.shortLabel || cat.name}</div>
                                <div style="font-size:11px; font-weight:800; color:var(--brand); margin-top:2px;">
                                    ${state.user.favoriteCategory === cat.id ? "✓ Выбрано (+10%)" : "Выбрать +10%"}
                                </div>
                            </div>
                        </div>
                    `
                        )
                        .join("")}
                </div>
            </div>

            <div style="background:#ffffff; border:1px solid var(--border); border-radius:18px; padding:16px 18px;">
                <h4 style="font-size:15px; margin:0 0 10px;">Персональные купоны и промокоды покупателя</h4>
                <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:10px;">
                    ${Object.values(PROMO_CODES)
                        .map(
                            (pr) => `
                        <div style="border:1px dashed var(--brand); background:var(--brand-soft); border-radius:14px; padding:12px 14px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
                            <div>
                                <strong style="font-size:14px; color:var(--brand-dark);">${pr.code}</strong>
                                <div style="font-size:12px; color:var(--text-secondary);">${pr.label}</div>
                            </div>
                            <button class="btn-outline" style="padding:6px 12px; font-size:11.5px;" onclick="applyPromoCode('${pr.code}'); closeProfileModal(); openCartModal();">
                                ${state.user.promoCode === pr.code ? "Активен ✓" : "Применить"}
                            </button>
                        </div>
                    `
                        )
                        .join("")}
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // ВКЛАДКА 2: МОИ ЗАКАЗЫ ПРОДУКТОВ И ЗАЯВКИ НА ТОРТЫ
    // ------------------------------------------------------------------------
    else if (activeTab === "orders") {
        const ordFilter = state.user.ordersFilter || "all";
        const filteredOrders = state.orders.filter((o) => {
            if (ordFilter === "active") return o.status !== "delivered";
            return true;
        });

        tabContentHtml = `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button class="quick-chip-btn ${ordFilter === "all" ? "active" : ""}" onclick="setProfileOrdersFilter('all')">
                        Все заказы (${state.orders.length})
                    </button>
                    <button class="quick-chip-btn ${ordFilter === "active" ? "active" : ""}" onclick="setProfileOrdersFilter('active')">
                        Активные в сборке (${state.orders.filter((o) => o.status !== "delivered").length})
                    </button>
                    <button class="quick-chip-btn ${ordFilter === "cakes" ? "active" : ""}" onclick="setProfileOrdersFilter('cakes')">
                        🎂 Индивидуальные торты (${state.cakeOrders.length})
                    </button>
                </div>
            </div>

            ${
                ordFilter === "cakes"
                    ? `
                <div style="display:flex; flex-direction:column; gap:12px;">
                    ${state.cakeOrders
                        .map(
                            (ck) => `
                        <div style="border:1px solid var(--border); border-radius:16px; padding:16px; background:#ffffff;">
                            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                                <div>
                                    <strong style="font-size:15px;">Заявка на торт #${ck.id}</strong> · <span style="font-size:12px; color:var(--text-muted);">${ck.createdAt}</span>
                                    <div style="font-size:12.5px; color:var(--text-secondary);">Филиал выдачи: <strong>${ck.storeName}</strong></div>
                                </div>
                                <span style="background:var(--brand-soft); color:var(--brand-dark); font-weight:800; font-size:12px; padding:5px 12px; border-radius:99px;">
                                    ${ck.status}
                                </span>
                            </div>
                            <div style="font-size:13px; color:var(--text-secondary); background:var(--bg); padding:10px 12px; border-radius:10px;">
                                <div><strong>Торжество:</strong> ${ck.event} · <strong>Вес:</strong> ${ck.weightKg} кг</div>
                                <div><strong>Начинка:</strong> ${ck.filling}</div>
                                <div><strong>Пожелания и декор:</strong> ${ck.notes || "Классическое оформление"}</div>
                            </div>
                        </div>
                    `
                        )
                        .join("")}
                </div>
            `
                    : `
                <div style="display:flex; flex-direction:column; gap:14px;">
                    ${filteredOrders
                        .map((o) => {
                            const orderedSum = o.items.reduce((acc, i) => acc + Math.round(i.orderedQty * i.unitPrice), 0);
                            const actualSum = o.items.reduce((acc, i) => acc + Math.round(i.actualQty * i.unitPrice), 0);
                            const total = Math.max(0, actualSum + (o.deliveryFee || 0) - (o.bonusSpent || 0));
                            const currentRating = state.user.orderRatings[o.id] || 0;
                            const stIdx = Math.max(0, ORDER_STATUSES.findIndex((s) => s.code === o.status));

                            return `
                            <div style="border:1px solid var(--border); border-radius:18px; padding:18px; background:#ffffff;">
                                <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px; margin-bottom:12px;">
                                    <div>
                                        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                                            <strong style="font-size:16px;">Заказ #${o.id}</strong>
                                            <span style="font-size:12px; color:var(--text-muted);">${o.createdAt}</span>
                                            <span style="background:var(--brand-soft); color:var(--brand-dark); font-size:11.5px; font-weight:800; padding:3px 10px; border-radius:99px;">
                                                ${getStatusLabel(o.status)}
                                            </span>
                                        </div>
                                        <div style="font-size:12.5px; color:var(--text-secondary); margin-top:4px;">
                                            ${o.address} · Оплата: <strong>${o.paymentMethod}</strong>
                                        </div>
                                    </div>
                                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                                        <button class="btn-outline" style="padding:7px 12px; font-size:12px;" onclick="printOrderReceipt('${o.id}')">
                                            🖨 Товарный чек
                                        </button>
                                        <button class="btn-outline" style="padding:7px 14px; font-size:12px; border-color:var(--brand); color:var(--brand);" onclick="repeatOrderInOneClick('${o.id}')">
                                            🔄 Повторить заказ в 1 клик
                                        </button>
                                    </div>
                                </div>

                                <div class="tracker-steps-row" style="margin-bottom:12px;">
                                    ${ORDER_STATUSES.map((st, idx) => {
                                        const cls = idx < stIdx ? "done" : idx === stIdx ? "current" : "";
                                        return `<span class="tracker-step-pill ${cls}">${idx < stIdx ? "✓ " : ""}${st.label}</span>`;
                                    }).join("")}
                                </div>

                                <div style="background:var(--bg); border-radius:12px; padding:10px 14px; margin-bottom:12px; font-size:13px;">
                                    ${o.items
                                        .map(
                                            (i) => `
                                        <div style="display:flex; justify-content:space-between; align-items:center; padding:5px 0; border-bottom:1px dashed var(--border);">
                                            <span><strong>${i.name}</strong></span>
                                            <span style="color:var(--text-secondary);">
                                                ${
                                                    i.unitType === "weighted"
                                                        ? `Заказ: ${formatWeight(i.orderedQty)} → <strong>Весы: ${formatWeight(i.actualQty)}</strong>`
                                                        : `${i.actualQty} шт`
                                                }
                                                · <strong>${formatKZT(i.actualQty * i.unitPrice)}</strong>
                                            </span>
                                        </div>
                                    `
                                        )
                                        .join("")}
                                </div>

                                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                                    <div style="font-size:13.5px;">
                                        Ориентировочно: <span style="color:var(--text-muted);">${formatKZT(orderedSum)}</span> ·
                                        <strong>Итого по чеку весов: <span style="color:var(--brand); font-size:15px;">${formatKZT(total)}</span></strong>
                                        ${o.bonusSpent > 0 ? `<span style="font-size:12px; color:#b45309;"> (бонусами −${formatKZT(o.bonusSpent)})</span>` : ""}
                                    </div>
                                    <div style="display:flex; align-items:center; gap:8px;">
                                        <span style="font-size:12px; color:var(--text-muted);">Оценка сборки:</span>
                                        <div class="star-rating-group">
                                            ${[1, 2, 3, 4, 5]
                                                .map(
                                                    (star) => `
                                                <button class="star-btn ${star <= currentRating ? "filled" : ""}"
                                                        onclick="rateOrderStars('${o.id}', ${star})"
                                                        title="Оценить на ${star} из 5">★</button>
                                            `
                                                )
                                                .join("")}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `;
                        })
                        .join("")}
                </div>
            `
            }
        `;
    }

    // ------------------------------------------------------------------------
    // ВКЛАДКА 3: ИСТОРИЯ БОНУСОВ И ПЕРЕВОД БОНУСОВ БЛИЗКИМ
    // ------------------------------------------------------------------------
    else if (activeTab === "bonuses") {
        tabContentHtml = `
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:16px;">
                <div style="background:var(--bg); border:1px solid var(--border); border-radius:18px; padding:18px;">
                    <h4 style="font-size:15px; margin:0 0 6px;">Выписка по карте № ${state.user.cardNumber}</h4>
                    <p style="font-size:12.5px; color:var(--text-muted); margin-bottom:14px;">
                        Бонусы начисляются за онлайн-заказы на asiya.kz и при сканировании штрихкода на кассах всех 6 супермаркетов «Азия» в г. Костанай.
                    </p>
                    <div style="display:flex; flex-direction:column; gap:10px;">
                        ${state.user.bonusHistory
                            .map(
                                (bh) => `
                            <div style="background:#ffffff; border:1px solid var(--border); border-radius:12px; padding:12px 14px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
                                <div>
                                    <strong style="font-size:13px; display:block;">${bh.title}</strong>
                                    <span style="font-size:11.5px; color:var(--text-muted);">${bh.date} · Филиал: ${bh.branch}</span>
                                </div>
                                <strong style="font-size:15px; white-space:nowrap; color:${bh.amount >= 0 ? "var(--brand)" : "var(--danger)"};">
                                    ${bh.amount >= 0 ? "+" + formatKZT(bh.amount) : "−" + formatKZT(Math.abs(bh.amount))}
                                </strong>
                            </div>
                        `
                            )
                            .join("")}
                    </div>
                </div>

                <div style="display:flex; flex-direction:column; gap:16px;">
                    <div style="background:#ffffff; border:1px solid var(--border); border-radius:18px; padding:18px;">
                        <h4 style="font-size:15px; margin:0 0 6px;">🎁 Подарить бонусы близким по номеру телефона</h4>
                        <p style="font-size:12.5px; color:var(--text-secondary); margin-bottom:12px;">
                            Мгновенный перевод бонусов «Азия Клуб» членам семьи или друзьям в Костанае (без комиссии).
                        </p>
                        <form onsubmit="transferGiftBonuses(event)" style="display:flex; flex-direction:column; gap:10px;">
                            <div class="form-group">
                                <label>Телефон получателя в «Азия Клуб»</label>
                                <input type="tel" id="giftBonusPhone" placeholder="+7 (777) 000-00-00" value="+7 (777) 512-90-14" required />
                            </div>
                            <div class="form-group">
                                <label>Сумма перевода (доступно ${formatKZT(state.user.bonusBalance)})</label>
                                <input type="number" id="giftBonusAmount" min="50" max="${state.user.bonusBalance}" step="50" value="250" required />
                            </div>
                            <button type="submit" class="btn-primary-solid" style="padding:10px 16px;">
                                Перевести бонусы
                            </button>
                        </form>
                    </div>

                    <div style="background:var(--brand-soft); border:1px solid var(--brand-border); border-radius:18px; padding:18px; font-size:13px;">
                        <strong style="color:var(--brand-dark); display:block; margin-bottom:6px;">Правила программы лояльности «Азия Клуб»:</strong>
                        <ul style="padding-left:18px; color:var(--text-secondary); display:flex; flex-direction:column; gap:4px;">
                            <li>1 бонус = 1 тенге РК;</li>
                            <li>Оплата бонусами до <strong>50%</strong> от суммы чека;</li>
                            <li>Повышенный кешбэк <strong>10%</strong> на выбранную Любимую категорию месяца;</li>
                            <li>Скидка <strong>15%</strong> на торты и пирожные собственного цеха за 3 дня до и после Дня рождения.</li>
                        </ul>
                    </div>
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // ВКЛАДКА 4: МОИ АДРЕСА ДОСТАВКИ В Г. КОСТАНАЙ И ПРИВЯЗКА К 6 ФИЛИАЛАМ
    // ------------------------------------------------------------------------
    else if (activeTab === "addresses") {
        tabContentHtml = `
            <div class="address-book-grid">
                ${state.user.savedAddresses
                    .map((a) => {
                        const branch = STORES.find((s) => s.id === Number(a.storeId)) || STORES[0];
                        return `
                        <div class="address-card-item ${a.isDefault ? "active" : ""}">
                            <div>
                                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
                                    <strong style="font-size:15px;">${a.label}</strong>
                                    ${
                                        a.isDefault
                                            ? `<span style="font-size:11px; font-weight:800; color:var(--brand-dark); background:#ffffff; padding:3px 9px; border-radius:99px;">✓ Основной адрес</span>`
                                            : ""
                                    }
                                </div>
                                <div style="font-size:13.5px; font-weight:700; color:var(--text); margin-bottom:4px;">
                                    г. Костанай, ${a.street}
                                </div>
                                <div style="font-size:12px; color:var(--text-secondary); margin-bottom:8px;">
                                    Подъезд: ${a.entrance || "—"} · Этаж: ${a.floor || "—"} · Домофон: ${a.intercom || "—"}
                                </div>
                                <div style="font-size:12px; color:var(--brand-dark); background:rgba(16,158,82,0.08); padding:7px 10px; border-radius:8px;">
                                    Закрепленный хаб доставки: <strong>${branch.shortName}</strong>
                                </div>
                                ${a.comment ? `<div style="font-size:11.5px; color:var(--text-muted); margin-top:6px;">Комментарий: ${a.comment}</div>` : ""}
                            </div>

                            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; pt:8px; border-top:1px solid var(--border-subtle);">
                                ${
                                    !a.isDefault
                                        ? `<button class="btn-outline" style="padding:6px 12px; font-size:12px;" onclick="selectDefaultAddress('${a.id}')">Выбрать для доставки</button>`
                                        : `<span style="font-size:12px; font-weight:700; color:var(--brand);">Используется в корзине</span>`
                                }
                                ${
                                    state.user.savedAddresses.length > 1
                                        ? `<button class="btn-outline" style="padding:6px 10px; font-size:11.5px; color:var(--danger);" onclick="deleteSavedAddress('${a.id}')">Удалить</button>`
                                        : ""
                                }
                            </div>
                        </div>
                    `;
                    })
                    .join("")}
            </div>

            <div style="background:var(--bg); border:1px solid var(--border); border-radius:18px; padding:18px; margin-top:6px;">
                <h4 style="font-size:15px; margin:0 0 12px;">+ Добавить новый адрес в г. Костанай</h4>
                <form onsubmit="addNewSavedAddress(event)">
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Название адреса (Дом, Работа, Дача)</label>
                            <input type="text" id="newAddrLabel" placeholder="Например: Квартира в мкр Западный" required />
                        </div>
                        <div class="form-group">
                            <label>Улица, дом, квартира в г. Костанай</label>
                            <input type="text" id="newAddrStreet" placeholder="ул. Чернышевского, д. 70, кв. 15" required />
                        </div>
                        <div class="form-group">
                            <label>Ближайший филиал «Азия» (склад сборки)</label>
                            <select id="newAddrStoreId">
                                ${STORES.map((s) => `<option value="${s.id}">${s.name} (${s.shortName})</option>`).join("")}
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Подъезд / Этаж / Домофон</label>
                            <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
                                <input type="text" id="newAddrEntrance" placeholder="Подъезд" />
                                <input type="text" id="newAddrFloor" placeholder="Этаж" />
                                <input type="text" id="newAddrIntercom" placeholder="Домофон" />
                            </div>
                        </div>
                        <div class="form-group full">
                            <label>Комментарий для курьера</label>
                            <input type="text" id="newAddrComment" placeholder="Код калитки, ориентир входа..." />
                        </div>
                    </div>
                    <button type="submit" class="btn-primary-solid" style="max-width:280px;">
                        Сохранить и сделать основным
                    </button>
                </form>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // ВКЛАДКА 5: ИЗБРАННЫЕ ТОВАРЫ ПОКУПАТЕЛЯ (♥) И РЕГУЛЯРНЫЕ СПИСКИ ПОКУПОК
    // ------------------------------------------------------------------------
    else if (activeTab === "favorites") {
        const myLists = getShoppingLists();
        tabContentHtml = `
            <div style="background:var(--bg); border:1px solid var(--border); border-radius:18px; padding:16px; margin-bottom:18px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
                    <div>
                        <h4 style="font-size:15.5px; margin:0;">📋 Мои регулярные списки покупок (${myLists.length})</h4>
                        <span style="font-size:12px; color:var(--text-muted);">Собирайте готовые списки («На утро», «На неделю», «На дачу») и загружайте в корзину в 1 клик</span>
                    </div>
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:10px;">
                    ${myLists
                        .map(
                            (lst) => `
                        <div style="background:#fff; border:1px solid var(--border); border-radius:14px; padding:12px 14px; display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
                            <div>
                                <strong style="font-size:14px; display:block; margin-bottom:4px;">${lst.title}</strong>
                                <span style="font-size:12px; color:var(--text-secondary);">${lst.items.length} поз. · ${lst.subtitle || "Быстрая закупка"}</span>
                            </div>
                            <div style="display:flex; gap:6px;">
                                <button type="button" class="btn-add" style="padding:7px 12px; font-size:12px;" onclick="applyShoppingList('${lst.id}')">
                                    + Весь список в корзину
                                </button>
                                ${
                                    lst.isCustom
                                        ? `<button type="button" class="btn-outline" style="padding:7px 10px; font-size:12px; color:var(--danger);" onclick="deleteShoppingList('${lst.id}')">✕</button>`
                                        : ""
                                }
                            </div>
                        </div>
                    `
                        )
                        .join("")}
                </div>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                <div>
                    <h4 style="font-size:16px; margin:0;">Мои любимые продукты в «Азии» (${favProducts.length})</h4>
                    <span style="font-size:12.5px; color:var(--text-muted);">Отмечайте сердечком ♥ товары на витрине для быстрой еженедельной закупки</span>
                </div>
                ${
                    favProducts.length > 0
                        ? `<button class="btn-primary-solid" style="width:auto; padding:10px 18px;" onclick="addAllFavoritesToCart()">
                            🛒 Добавить все в корзину в 1 клик
                           </button>`
                        : ""
                }
            </div>

            ${
                favProducts.length === 0
                    ? `<div style="text-align:center; padding:32px; background:var(--bg); border-radius:16px; color:var(--text-muted);">
                        Список избранного пока пуст. Нажмите на сердечко ♥ на карточке любого товара в каталоге!
                       </div>`
                    : `<div class="products-grid">
                        ${favProducts.map((p) => renderProductCardHtml(p)).join("")}
                       </div>`
            }
        `;
    }

    // ------------------------------------------------------------------------
    // ВКЛАДКА 6: ПРОФИЛЬ, ВХОД ПО SMS/WHATSAPP И НАСТРОЙКИ СБОРКИ
    // ------------------------------------------------------------------------
    else if (activeTab === "settings") {
        tabContentHtml = `
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap:18px;">
                <div style="background:var(--bg); border:1px solid var(--border); border-radius:18px; padding:18px;">
                    <div style="font-size:11.5px; font-weight:800; color:var(--brand-dark); text-transform:uppercase; margin-bottom:6px;">
                        Авторизация по номеру телефона (WhatsApp / SMS OTP)
                    </div>
                    <h4 style="font-size:16px; margin:0 0 8px;">Статус: ${state.user.isAuthenticated ? "✓ Авторизован в «Азия Клуб»" : "Ожидает подтверждения"}</h4>
                    <p style="font-size:12.5px; color:var(--text-secondary); margin-bottom:12px;">
                        При входе по номеру телефона автоматически подтягивается ваша бонусная карта и история покупок во всех 6 супермаркетах Костаная.
                    </p>
                    <div class="form-group" style="margin-bottom:10px;">
                        <label>Номер мобильного телефона (Казахстан)</label>
                        <input type="tel" id="profileAuthPhoneInput" value="${state.user.phone}" />
                    </div>
                    <button type="button" class="btn-outline" style="width:100%; justify-content:center; padding:10px;" onclick="sendOtpCodeDemo()">
                        📲 Отправить 4-значный код в WhatsApp / SMS
                    </button>

                    ${
                        state.user.otpStep
                            ? `
                        <div style="margin-top:12px; background:#ffffff; border:1.5px solid var(--brand); border-radius:12px; padding:12px;">
                            <div style="font-size:12px; color:var(--brand-dark); font-weight:700; margin-bottom:6px;">
                                Код отправлен! (Демо-код: <strong>${state.user.otpGeneratedCode}</strong>)
                            </div>
                            <div style="display:flex; gap:8px;">
                                <input type="text" id="profileOtpCodeInput" value="${state.user.otpGeneratedCode}" maxlength="4" style="flex:1; padding:8px 12px; border:1px solid var(--border); border-radius:8px; font-weight:800; letter-spacing:4px; text-align:center;" />
                                <button type="button" class="btn-primary-solid" style="width:auto; padding:8px 16px;" onclick="verifyOtpCodeDemo()">Подтвердить</button>
                            </div>
                        </div>
                    `
                            : ""
                    }
                </div>

                <form onsubmit="saveUserProfileSettings(event)" style="background:#ffffff; border:1px solid var(--border); border-radius:18px; padding:18px;">
                    <h4 style="font-size:16px; margin:0 0 12px;">Личные данные и правила сборки заказа</h4>
                    <div class="form-grid" style="margin-bottom:12px;">
                        <div class="form-group">
                            <label>Имя и фамилия</label>
                            <input type="text" id="profNameInput" value="${state.user.name}" required />
                        </div>
                        <div class="form-group">
                            <label>Контактный телефон</label>
                            <input type="tel" id="profPhoneInput" value="${state.user.phone}" required />
                        </div>
                        <div class="form-group">
                            <label>E-mail для электронных чеков</label>
                            <input type="email" id="profEmailInput" value="${state.user.email || ""}" />
                        </div>
                        <div class="form-group">
                            <label>Дата рождения (−15% на торты)</label>
                            <input type="date" id="profBirthInput" value="${state.user.birthDate || "1992-05-14"}" />
                        </div>
                        <div class="form-group full">
                            <label>Правило по умолчанию для весовых товаров и замен</label>
                            <select id="profWeightPolicySelect">
                                <option value="call_me" ${state.user.weightPolicy === "call_me" ? "selected" : ""}>Позвонить или написать в WhatsApp для согласования</option>
                                <option value="replace_similar" ${state.user.weightPolicy === "replace_similar" ? "selected" : ""}>Подобрать самый свежий аналог без звонка</option>
                                <option value="remove_item" ${state.user.weightPolicy === "remove_item" ? "selected" : ""}>Убрать отсутствующую позицию из заказа</option>
                            </select>
                        </div>
                    </div>

                    <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:14px; font-size:13px;">
                        <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
                            <input type="checkbox" id="notifWhatsapp" ${state.user.notifications.whatsappStatus ? "checked" : ""} />
                            <span>Отправлять точный вес и счет Kaspi.kz в WhatsApp после сборки</span>
                        </label>
                        <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
                            <input type="checkbox" id="notifHotBread" ${state.user.notifications.hotBreadPush ? "checked" : ""} />
                            <span>Уведомлять о выходе горячего хлеба из печи и вечерних скидках −20%</span>
                        </label>
                        <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
                            <input type="checkbox" id="notifEco" ${state.user.notifications.ecoPackaging ? "checked" : ""} />
                            <span>Эко-сборка: минимум полиэтиленовых пакетов (при соблюдении товарного соседства)</span>
                        </label>
                    </div>

                    <button type="submit" class="btn-primary-solid">
                        Сохранить настройки профиля
                    </button>
                </form>
            </div>
        `;
    }

    return `
        <div class="cabinet-layout">
            <div class="cabinet-tabs-bar">
                <button class="cabinet-tab-btn ${activeTab === "overview" ? "active" : ""}" onclick="setProfileTab('overview')">
                    <span>💳 Карта «Азия Клуб»</span>
                    <span class="cabinet-tab-badge">${formatKZT(state.user.bonusBalance)}</span>
                </button>
                <button class="cabinet-tab-btn ${activeTab === "orders" ? "active" : ""}" onclick="setProfileTab('orders')">
                    <span>📦 Мои заказы и торты</span>
                    <span class="cabinet-tab-badge">${state.orders.length + state.cakeOrders.length}</span>
                </button>
                <button class="cabinet-tab-btn ${activeTab === "bonuses" ? "active" : ""}" onclick="setProfileTab('bonuses')">
                    <span>✨ История бонусов</span>
                    <span class="cabinet-tab-badge">${tier.rate}%</span>
                </button>
                <button class="cabinet-tab-btn ${activeTab === "addresses" ? "active" : ""}" onclick="setProfileTab('addresses')">
                    <span>📍 Мои адреса в Костанае</span>
                    <span class="cabinet-tab-badge">${state.user.savedAddresses.length}</span>
                </button>
                <button class="cabinet-tab-btn ${activeTab === "favorites" ? "active" : ""}" onclick="setProfileTab('favorites')">
                    <span>♥ Избранное</span>
                    <span class="cabinet-tab-badge">${favProductIds.length}</span>
                </button>
                <button class="cabinet-tab-btn ${activeTab === "settings" ? "active" : ""}" onclick="setProfileTab('settings')">
                    <span>⚙️ Профиль и вход SMS</span>
                </button>
            </div>

            <div>${tabContentHtml}</div>
        </div>
    `;
}

function renderProfileModalBody() {
    const html = buildProfileCabinetHtml();
    const modalContainer = document.getElementById("profileModalBody");
    if (modalContainer) modalContainer.innerHTML = html;
    const pageContainer = document.getElementById("profilePageContainer");
    if (pageContainer) pageContainer.innerHTML = html;
}

// ============================================================================
// МОДУЛЬ СБОРЩИКА ЗАКАЗОВ (ТСД + СКАНЕР ВЕСОВОГО ШТРИХКОДА 22)
// ============================================================================
const ORDER_STATUSES = [
    { code: "new", label: "Новый" },
    { code: "picking", label: "В сборке" },
    { code: "picked", label: "Собран (Счет Kaspi)" },
    { code: "out_for_delivery", label: "Передан курьеру" },
    { code: "delivered", label: "Доставлен" }
];

function getStatusLabel(code) {
    const st = ORDER_STATUSES.find((s) => s.code === code);
    return st ? st.label : code;
}

async function simulateBarcodeScan() {
    const input = (document.getElementById("barcodeScannerInput").value || "").trim();
    const resEl = document.getElementById("barcodeScanResult");
    if (!/^(2[0-9])\d{11}$/.test(input)) {
        resEl.style.color = "#b91c1c";
        resEl.textContent = "Ошибка: введите 13 цифр с префиксом 22 (например, 2200145010855)";
        return;
    }
    const itemCode = input.slice(2, 7);
    const weightGrams = parseInt(input.slice(7, 12), 10);
    const weightKg = Number((weightGrams / 1000).toFixed(3));
    const skuLookup = `22${itemCode}`;

    if (state.orders.length > 0) {
        const order = state.orders[0];
        const itemIdx = order.items.findIndex((i) => i.sku === skuLookup || i.unitType === "weighted");
        if (itemIdx !== -1) {
            order.items[itemIdx].actualQty = weightKg;
            try {
                await fetch("/api/orders", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ orderId: order.id, itemIndex: itemIdx, actualQty: weightKg })
                });
            } catch (e) {}
        }
    }

    resEl.style.color = "var(--brand)";
    resEl.textContent = `✓ Распознан код ${skuLookup}: точный вес с весов = ${weightGrams} г (${weightKg} кг). Сохранено на сервере!`;
    renderLiveOrderTracker();
    renderPickerView();
    renderAdminPanel();
}

async function updateOrderStatus(orderId, newStatus) {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    order.status = newStatus;
    renderLiveOrderTracker();
    renderPickerView();
    renderAdminPanel();
    try {
        await fetch("/api/orders", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId, status: newStatus })
        });
        showServerToast(`Статус заказа #${orderId} обновлен: ${getStatusLabel(newStatus)}`);
    } catch (e) {}
}

async function updateActualItemWeight(orderId, itemIdx, newActualQtyStr) {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    const val = parseFloat(newActualQtyStr);
    if (!isNaN(val) && val >= 0) {
        order.items[itemIdx].actualQty = val;
        renderLiveOrderTracker();
        renderPickerView();
        renderAdminPanel();
        try {
            await fetch("/api/orders", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId, itemIndex: itemIdx, actualQty: val })
            });
            showServerToast(`Фактический вес в заказе #${orderId} сохранен на сервере`);
        } catch (e) {}
    }
}

function printOrderReceipt(orderId) {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    const actualTotal = order.items.reduce((s, i) => s + Math.round(i.actualQty * i.unitPrice), 0);
    const payable = Math.max(0, actualTotal + order.deliveryFee - order.bonusSpent);
    const win = window.open("", "_blank", "width=760,height=840");
    if (!win) {
        alert("Разрешите всплывающие окна для печати маршрутного листа / чека.");
        return;
    }
    const rowsHtml = order.items
        .map(
            (item, idx) => `
        <tr>
            <td style="padding:8px; border-bottom:1px solid #e2e8f0;">${idx + 1}</td>
            <td style="padding:8px; border-bottom:1px solid #e2e8f0;"><strong>${item.name}</strong><br><small style="color:#64748b;">Код: ${item.sku || "—"}</small></td>
            <td style="padding:8px; border-bottom:1px solid #e2e8f0; text-align:center;">${item.unitType === "weighted" ? formatWeight(item.orderedQty) : item.orderedQty + " шт"}</td>
            <td style="padding:8px; border-bottom:1px solid #e2e8f0; text-align:center;"><strong>${item.unitType === "weighted" ? formatWeight(item.actualQty) : item.actualQty + " шт"}</strong></td>
            <td style="padding:8px; border-bottom:1px solid #e2e8f0; text-align:right;">${formatKZT(item.unitPrice)}</td>
            <td style="padding:8px; border-bottom:1px solid #e2e8f0; text-align:right;"><strong>${formatKZT(item.actualQty * item.unitPrice)}</strong></td>
        </tr>
    `
        )
        .join("");

    win.document.write(`
        <!DOCTYPE html>
        <html lang="ru">
        <head>
            <meta charset="UTF-8" />
            <title>Маршрутный лист и товарный чек #${order.id} — Супермаркет «Азия»</title>
            <style>
                body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; padding: 28px; }
                .header { display: flex; justify-content: space-between; border-bottom: 2px solid #009a49; padding-bottom: 14px; margin-bottom: 18px; }
                table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px; }
                th { background: #f1f5f9; text-align: left; padding: 8px; border-bottom: 2px solid #cbd5e1; }
                .totals { margin-top: 16px; text-align: right; font-size: 14px; }
                .btn-print { background: #009a49; color: #fff; border: none; padding: 10px 18px; border-radius: 8px; font-weight: 700; cursor: pointer; margin-bottom: 16px; }
                @media print { .btn-print { display: none; } }
            </style>
        </head>
        <body>
            <button class="btn-print" onclick="window.print()">🖨 Распечатать накладную / чек</button>
            <div class="header">
                <div>
                    <h2 style="margin:0; color:#009a49;">СУПЕРМАРКЕТ «АЗИЯ» (ASIYA.KZ)</h2>
                    <div style="font-size:12px; color:#475569; margin-top:4px;">
                        ИП «ТД АЗИЯ» (ИП Мамедова Елена Станиславовна) · БИН/ИИН 691020300063<br>
                        Республика Казахстан, г. Костанай, пр. Абая, 111
                    </div>
                </div>
                <div style="text-align:right;">
                    <h3 style="margin:0;">Заказ #${order.id}</h3>
                    <div style="font-size:12px; color:#475569; margin-top:4px;">${order.createdAt}</div>
                    <div style="font-size:12px; font-weight:700; color:#009a49; margin-top:4px;">${getStatusLabel(order.status)}</div>
                </div>
            </div>
            <div style="font-size:13px; background:#f8fafc; padding:12px; border-radius:8px; border:1px solid #e2e8f0;">
                <div><strong>Клиент:</strong> ${order.customerName || "Покупатель asiya.kz"} (${order.customerPhone || "+7 777 000-00-00"})</div>
                <div style="margin-top:4px;"><strong>Доставка / Самовывоз:</strong> ${order.address}</div>
                <div style="margin-top:4px;"><strong>Способ оплаты:</strong> ${order.paymentMethod}</div>
                ${order.comment ? `<div style="margin-top:4px;"><strong>Комментарий к сборке:</strong> ${order.comment}</div>` : ""}
            </div>
            <table>
                <thead>
                    <tr>
                        <th>№</th>
                        <th>Наименование товара</th>
                        <th style="text-align:center;">Заказ</th>
                        <th style="text-align:center;">Факт (весы)</th>
                        <th style="text-align:right;">Цена</th>
                        <th style="text-align:right;">Сумма</th>
                    </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
            </table>
            <div class="totals">
                <div>Сумма товаров по фактическому весу: <strong>${formatKZT(actualTotal)}</strong></div>
                <div>Доставка: <strong>${formatKZT(order.deliveryFee)}</strong></div>
                <div>Списано бонусов «Азия Клуб»: <strong>-${formatKZT(order.bonusSpent)}</strong></div>
                <div style="font-size:18px; color:#009a49; margin-top:6px;">ИТОГО К ОПЛАТЕ: <strong>${formatKZT(payable)}</strong></div>
            </div>
            <div style="margin-top:32px; font-size:12px; color:#64748b; display:flex; justify-content:space-between; border-top:1px dashed #cbd5e1; padding-top:12px;">
                <span>Сборщик филиала: _______________________</span>
                <span>Курьер / Выдача: _______________________</span>
                <span>Подпись клиента: _______________________</span>
            </div>
        </body>
        </html>
    `);
    win.document.close();
}

function sendWhatsAppOrderUpdate(orderId) {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    const actualTotal = order.items.reduce((s, i) => s + Math.round(i.actualQty * i.unitPrice), 0);
    const payable = Math.max(0, actualTotal + order.deliveryFee - order.bonusSpent);
    const rawPhone = (order.customerPhone || "+77772415589").replace(/\D/g, "");
    const cleanPhone = rawPhone.startsWith("8") ? "7" + rawPhone.slice(1) : rawPhone;
    const lines = order.items
        .map((i) => `• ${i.name}: ${i.unitType === "weighted" ? formatWeight(i.actualQty) : i.actualQty + " шт"} = ${formatKZT(i.actualQty * i.unitPrice)}`)
        .join("\n");
    const msg = `Здравствуйте! Супермаркет «Азия» (г. Костанай, asiya.kz).\nВаш заказ #${order.id} собран и взвешен:\n${lines}\n\nИтого к оплате (с учетом точного веса): ${formatKZT(payable)}.\nСпособ оплаты: ${order.paymentMethod}.`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, "_blank");
}

function renderPickerView() {
    const store = getCurrentStore();
    const pickerStoreEl = document.getElementById("pickerStoreName");
    if (pickerStoreEl) pickerStoreEl.textContent = store.name;

    const container = document.getElementById("pickerOrdersContainer");
    if (!container) return;

    container.innerHTML = state.orders
        .map((order) => {
            const orderedTotal = order.items.reduce((s, i) => s + Math.round(i.orderedQty * i.unitPrice), 0);
            const actualTotal = order.items.reduce((s, i) => s + Math.round(i.actualQty * i.unitPrice), 0);
            const payable = Math.max(0, actualTotal + order.deliveryFee - order.bonusSpent);

            return `
            <div class="content-card">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px; border-bottom:1px solid var(--border); padding-bottom:12px; margin-bottom:14px;">
                    <div>
                        <h3 style="font-size:18px;">Заказ #${order.id} · <span style="color:var(--brand);">${getStatusLabel(order.status)}</span></h3>
                        <div style="font-size:13px; color:var(--text-muted);">
                            ${order.address} · ${order.paymentMethod}
                        </div>
                    </div>
                    <div style="text-align:right; display:flex; flex-direction:column; align-items:flex-end; gap:6px;">
                        <div style="font-size:12px; color:var(--text-muted);">Ориентировочно при заказе: ${formatKZT(orderedTotal)}</div>
                        <div style="font-size:16px; font-weight:800; color:var(--brand);">
                            Фактический вес к оплате: ${formatKZT(payable)}
                        </div>
                        <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:flex-end;">
                            <button class="btn-outline" style="font-size:12px; padding:5px 10px;" onclick="sendWhatsAppOrderUpdate('${order.id}')">
                                💬 Счет клиенту в WhatsApp
                            </button>
                            <button class="btn-outline" style="font-size:12px; padding:5px 10px;" onclick="printOrderReceipt('${order.id}')">
                                🖨 Печать листа сборки / чека
                            </button>
                        </div>
                    </div>
                </div>

                <div style="margin-bottom:14px;">
                    ${order.items
                        .map(
                            (item, idx) => `
                        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px dashed var(--border); gap:12px; flex-wrap:wrap;">
                            <div>
                                <strong>${item.name}</strong>
                                <div style="font-size:12px; color:var(--text-muted);">
                                    Цена: ${formatKZT(item.unitPrice)} / ${item.unitType === "weighted" ? "кг" : "шт"} ·
                                    Заказано: <strong>${item.unitType === "weighted" ? formatWeight(item.orderedQty) : item.orderedQty + " шт"}</strong>
                                </div>
                            </div>
                            <div style="display:flex; align-items:center; gap:10px;">
                                <label style="font-size:12px; color:var(--text-muted);">
                                    ${item.unitType === "weighted" ? "Факт. вес (кг):" : "Факт (шт):"}
                                </label>
                                <input
                                    type="number"
                                    step="${item.unitType === "weighted" ? "0.005" : "1"}"
                                    value="${item.actualQty}"
                                    style="width:92px; padding:6px 8px; border:1px solid var(--border); border-radius:8px; font-weight:700;"
                                    onchange="updateActualItemWeight('${order.id}', ${idx}, this.value)"
                                />
                                <strong style="min-width:85px; text-align:right;">
                                    ${formatKZT(item.actualQty * item.unitPrice)}
                                </strong>
                            </div>
                        </div>
                    `
                        )
                        .join("")}
                </div>

                <div style="font-size:12px; font-weight:700; color:var(--text-muted);">СТАТУС СБОРКИ И ОТПРАВКА УДАЛЕННОГО СЧЕТА В KASPI.KZ:</div>
                <div class="status-pills">
                    ${ORDER_STATUSES.map(
                        (st) => `
                        <button class="status-pill-btn ${order.status === st.code ? "active" : ""}"
                                onclick="updateOrderStatus('${order.id}', '${st.code}')">
                            ${st.label}
                        </button>
                    `
                    ).join("")}
                </div>
            </div>
        `;
        })
        .join("");
}

// ============================================================================
// ПОЛНОЦЕННАЯ АДМИН-ПАНЕЛЬ (CMS УПРАВЛЕНИЯ МАГАЗИНОМ БЕЗ 1С)
// ============================================================================
function setAdminTab(tabName) {
    state.adminTab = tabName;
    renderAdminPanel();
}

async function saveAdminProductRow(productId) {
    const priceInput = document.getElementById(`adm-price-${productId}`);
    const oldPriceInput = document.getElementById(`adm-oldprice-${productId}`);
    const stockInput = document.getElementById(`adm-stock-${productId}`);
    const applyAll = document.getElementById("adm-apply-all-stores")
        ? document.getElementById("adm-apply-all-stores").checked
        : true;

    const price = Number(priceInput.value);
    const oldPrice = oldPriceInput.value ? Number(oldPriceInput.value) : null;
    const stock = Number(stockInput.value);

    try {
        const res = await fetch("/api/admin/products", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                productId,
                storeId: state.currentStoreId,
                applyAllStores: applyAll,
                price,
                oldPrice,
                stock
            })
        });
        if (res.ok) {
            await syncWithServer();
            showServerToast(`✅ Товар #${productId}: цена ${formatKZT(price)} и остаток (${stock}) сохранены на сервере!`);
        }
    } catch (e) {
        showServerToast("⚠️ Ошибка связи с сервером");
    }
}

async function deleteAdminProduct(productId) {
    if (!confirm("Удалить этот товар из каталога магазина?")) return;
    try {
        const res = await fetch("/api/admin/products", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId })
        });
        if (res.ok) {
            await syncWithServer();
            showServerToast(`🗑 Товар #${productId} удален из серверной базы`);
        }
    } catch (e) {}
}

async function createNewAdminProduct(event) {
    event.preventDefault();
    const name = document.getElementById("newProdName").value.trim();
    const sku = document.getElementById("newProdSku").value.trim();
    const category = document.getElementById("newProdCategory").value;
    const unitType = document.getElementById("newProdUnitType").value;
    const price = Number(document.getElementById("newProdPrice").value);
    const oldPrice = document.getElementById("newProdOldPrice").value
        ? Number(document.getElementById("newProdOldPrice").value)
        : null;
    const stock = Number(document.getElementById("newProdStock").value);
    const image = document.getElementById("newProdImage").value.trim();
    const avgPieceNote = document.getElementById("newProdDesc").value.trim();
    const isOwnProduction = document.getElementById("newProdOwn").checked;
    const isNovelty = document.getElementById("newProdNovelty").checked;

    try {
        const res = await fetch("/api/admin/products", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name,
                sku,
                category,
                unitType,
                price,
                oldPrice,
                stock,
                image,
                avgPieceNote,
                isOwnProduction,
                isNovelty
            })
        });
        if (res.ok) {
            await syncWithServer();
            state.adminTab = "products";
            renderAdminPanel();
            showServerToast(`🎉 Новый товар «${name}» добавлен во все 6 супермаркетов!`);
        }
    } catch (e) {
        showServerToast("⚠️ Ошибка сохранения товара");
    }
}

function handleCsvFileSelect(inputEl) {
    const file = inputEl.files && inputEl.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        const area = document.getElementById("csvImportTextarea");
        if (area) area.value = e.target.result;
    };
    reader.readAsText(file, "UTF-8");
}

async function submitCsvImport() {
    const csvText = (document.getElementById("csvImportTextarea").value || "").trim();
    if (!csvText) {
        alert("Вставьте строки CSV или выберите файл .csv с компьютера");
        return;
    }
    try {
        const res = await fetch("/api/admin/import-csv", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ csvText })
        });
        const data = await res.json();
        if (res.ok) {
            await syncWithServer();
            showServerToast(
                `📊 Прайс загружен! Обновлено товаров: ${data.updatedCount}, добавлено новых: ${data.createdCount}`
            );
            state.adminTab = "products";
            renderAdminPanel();
        }
    } catch (e) {
        showServerToast("⚠️ Ошибка импорта CSV");
    }
}

async function updateCakeOrderStatus(cakeId, status) {
    try {
        await fetch("/api/cakes", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ cakeId, status })
        });
        await syncWithServer();
        showServerToast(`🎂 Статус заявки #${cakeId}: ${status}`);
    } catch (e) {}
}

async function saveTelegramSettings(sendTest) {
    const telegramBotToken = document.getElementById("admTgToken").value.trim();
    const telegramChatId = document.getElementById("admTgChatId").value.trim();
    try {
        const res = await fetch("/api/admin/settings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ telegramBotToken, telegramChatId, sendTest })
        });
        const data = await res.json();
        if (res.ok) {
            showServerToast(
                sendTest
                    ? data.testResult && data.testResult.sent
                        ? "✅ Тестовое сообщение отправлено в Telegram!"
                        : "⚠️ Настройки сохранены (проверьте Token и Chat ID для отправки)"
                    : "✅ Настройки уведомлений сохранены на сервере"
            );
        }
    } catch (e) {}
}

async function resetServerDemoDatabase() {
    if (!confirm("Вернуть все товары, цены, остатки и заказы к исходному демонстрационному состоянию?")) return;
    try {
        const res = await fetch("/api/admin/reset-demo", { method: "POST" });
        if (res.ok) {
            await syncWithServer();
            showServerToast("🔄 Демо-база магазина «Азия» полностью восстановлена!");
        }
    } catch (e) {}
}

function renderAdminPanel() {
    const container = document.getElementById("adminPanelContainer");
    if (!container) return;

    const store = getCurrentStore();
    const totalRevenue = state.orders.reduce((sum, o) => {
        const ordSum = o.items.reduce((acc, i) => acc + Math.round(i.actualQty * i.unitPrice), 0);
        return sum + Math.max(0, ordSum + (o.deliveryFee || 0) - (o.bonusSpent || 0));
    }, 0);
    const ownProdCount = PRODUCTS.filter((p) => p.isOwnProduction).length;
    const promoCount = PRODUCTS.filter(
        (p) => p.inventory[state.currentStoreId] && p.inventory[state.currentStoreId].oldPrice
    ).length;

    let tabContentHtml = "";

    if (state.adminTab === "products") {
        const filteredAdminProducts = PRODUCTS.filter((p) => {
            if (state.adminCategoryFilter !== "all" && p.category !== state.adminCategoryFilter) return false;
            if (
                state.adminSearchQuery &&
                !p.name.toLowerCase().includes(state.adminSearchQuery.toLowerCase()) &&
                !String(p.sku).includes(state.adminSearchQuery)
            ) {
                return false;
            }
            return true;
        });

        tabContentHtml = `
            <div class="content-card">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:16px;">
                    <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
                        <input
                            type="search"
                            placeholder="Поиск по названию или коду SKU..."
                            value="${state.adminSearchQuery}"
                            oninput="state.adminSearchQuery = this.value; renderAdminPanel();"
                            style="padding:9px 14px; border-radius:10px; border:1.5px solid var(--border); font-size:13px; min-width:260px;"
                        />
                        <select
                            onchange="state.adminCategoryFilter = this.value; renderAdminPanel();"
                            style="padding:9px 12px; border-radius:10px; border:1.5px solid var(--border); font-size:13px; font-weight:600;"
                        >
                            ${CATEGORIES.map(
                                (c) =>
                                    `<option value="${c.id}" ${state.adminCategoryFilter === c.id ? "selected" : ""}>${c.name}</option>`
                            ).join("")}
                        </select>
                    </div>

                    <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
                        <label style="font-size:13px; font-weight:700; color:var(--brand-dark); display:flex; align-items:center; gap:6px; cursor:pointer;">
                            <input
                                type="checkbox"
                                id="adm-apply-all-stores"
                                ${state.applyAllStoresInAdmin ? "checked" : ""}
                                onchange="state.applyAllStoresInAdmin = this.checked"
                            />
                            Применять изменения цен сразу ко всем 6 филиалам
                        </label>
                        <button class="btn-cart" style="padding:9px 16px; font-size:13px;" onclick="setAdminTab('add_product')">
                            + Добавить новый товар
                        </button>
                    </div>
                </div>

                <div class="admin-table-wrap">
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>Фото / Код</th>
                                <th>Наименование товара</th>
                                <th>Раздел / Тип</th>
                                <th>Цена (${store.shortName}), ₸</th>
                                <th>Старая цена (Акция), ₸</th>
                                <th>Остаток на складе</th>
                                <th>Действия</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filteredAdminProducts
                                .map((p) => {
                                    const inv = p.inventory[state.currentStoreId] || { price: 0, oldPrice: "", stock: 0 };
                                    const catObj = CATEGORIES.find((c) => c.id === p.category);
                                    return `
                                    <tr>
                                        <td>
                                            <div style="display:flex; align-items:center; gap:10px;">
                                                <img src="${p.image}" alt="" style="width:44px; height:44px; border-radius:10px; object-fit:cover; background:#f3f4f6;" />
                                                <code style="font-size:12px; font-weight:700; color:var(--text-secondary);">${p.sku}</code>
                                            </div>
                                        </td>
                                        <td>
                                            <strong style="font-size:13.5px; color:var(--text);">${p.name}</strong>
                                            <div style="font-size:11.5px; color:var(--text-muted);">
                                                ${p.isOwnProduction ? "⭐ Собственное производство «Азия»" : "Торговая марка поставщика"}
                                            </div>
                                        </td>
                                        <td>
                                            <span style="font-size:12px; font-weight:600;">${catObj ? catObj.shortLabel : p.category}</span><br/>
                                            <span style="font-size:11px; color:var(--text-muted);">${p.unitType === "weighted" ? "Весовой (кг)" : "Штучный (шт)"}</span>
                                        </td>
                                        <td>
                                            <input type="number" id="adm-price-${p.id}" class="admin-input-sm" value="${inv.price}" />
                                        </td>
                                        <td>
                                            <input type="number" id="adm-oldprice-${p.id}" class="admin-input-sm" placeholder="Нет скидки" value="${inv.oldPrice || ""}" />
                                        </td>
                                        <td>
                                            <div style="display:flex; align-items:center; gap:6px;">
                                                <input type="number" step="${p.unitType === "weighted" ? "0.5" : "1"}" id="adm-stock-${p.id}" class="admin-input-sm" value="${inv.stock}" />
                                                <span style="font-size:12px; color:var(--text-muted);">${p.unitType === "weighted" ? "кг" : "шт"}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div style="display:flex; gap:6px;">
                                                <button class="btn-outline" style="padding:7px 12px; font-size:12px; border-color:var(--brand); color:var(--brand);" onclick="saveAdminProductRow(${p.id})">
                                                    Сохранить
                                                </button>
                                                <button class="btn-outline" style="padding:7px 10px; font-size:12px; color:#b91c1c;" onclick="deleteAdminProduct(${p.id})" title="Удалить товар">
                                                    ✕
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                `;
                                })
                                .join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } else if (state.adminTab === "add_product") {
        tabContentHtml = `
            <div class="content-card">
                <h3 style="font-size:20px; margin-bottom:6px;">Добавить новый товар в каталог «Азия» (без 1С)</h3>
                <p style="font-size:13.5px; color:var(--text-muted); margin-bottom:18px;">
                    Товар мгновенно появится на витрине сайта и будет сохранен в серверной базе <code>data/asiya_db.json</code> для всех 6 супермаркетов Костаная.
                </p>
                <form onsubmit="createNewAdminProduct(event)">
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Наименование товара</label>
                            <input type="text" id="newProdName" placeholder="Например: Пирог домашний с яблоком и корицей, 800 г" required />
                        </div>
                        <div class="form-group">
                            <label>Код товара (SKU / штрихкод весов с префиксом 22)</label>
                            <input type="text" id="newProdSku" value="2200890" required />
                        </div>
                        <div class="form-group">
                            <label>Раздел каталога</label>
                            <select id="newProdCategory">
                                ${CATEGORIES.filter((c) => c.id !== "all")
                                    .map((c) => `<option value="${c.id}">${c.name}</option>`)
                                    .join("")}
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Тип учета и фасовки</label>
                            <select id="newProdUnitType">
                                <option value="weighted">Весовой товар (цена за 1 кг, шаг 100 г / 500 г / 1 кг)</option>
                                <option value="piece">Штучный товар (цена за 1 упаковку / шт)</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Актуальная цена (₸)</label>
                            <input type="number" id="newProdPrice" value="2190" min="10" required />
                        </div>
                        <div class="form-group">
                            <label>Старая цена до скидки (₸, необязательно)</label>
                            <input type="number" id="newProdOldPrice" placeholder="Например: 2590" />
                        </div>
                        <div class="form-group">
                            <label>Начальный остаток на складах (кг или шт)</label>
                            <input type="number" step="0.5" id="newProdStock" value="25" required />
                        </div>
                        <div class="form-group">
                            <label>Ссылка на фото товара (или выберите готовое фото ниже)</label>
                            <input type="url" id="newProdImage" value="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80" required />
                        </div>
                        <div class="form-group full">
                            <label>Быстрый выбор красивого фото по категории:</label>
                            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                                <button type="button" class="btn-outline" style="padding:5px 12px; font-size:12px;" onclick="document.getElementById('newProdImage').value='https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80'">Хлеб и выпечка</button>
                                <button type="button" class="btn-outline" style="padding:5px 12px; font-size:12px;" onclick="document.getElementById('newProdImage').value='https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=80'">Торт / Пирожное</button>
                                <button type="button" class="btn-outline" style="padding:5px 12px; font-size:12px;" onclick="document.getElementById('newProdImage').value='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=700&q=80'">Салат / Кулинария</button>
                                <button type="button" class="btn-outline" style="padding:5px 12px; font-size:12px;" onclick="document.getElementById('newProdImage').value='https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=700&q=80'">Пельмени / Манты</button>
                                <button type="button" class="btn-outline" style="padding:5px 12px; font-size:12px;" onclick="document.getElementById('newProdImage').value='https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=700&q=80'">Фрукты / Овощи</button>
                                <button type="button" class="btn-outline" style="padding:5px 12px; font-size:12px;" onclick="document.getElementById('newProdImage').value='https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=700&q=80'">Молочные продукты</button>
                            </div>
                        </div>
                        <div class="form-group full">
                            <label>Краткое описание (состав, преимущества, вес порции)</label>
                            <input type="text" id="newProdDesc" value="Свежая выпечка собственной пекарни «Азия» по фирменному рецепту" />
                        </div>
                        <div class="form-group full" style="flex-direction:row; gap:20px; align-items:center;">
                            <label style="display:flex; align-items:center; gap:6px; cursor:pointer; font-size:13px;">
                                <input type="checkbox" id="newProdOwn" checked /> Собственное производство «Азия»
                            </label>
                            <label style="display:flex; align-items:center; gap:6px; cursor:pointer; font-size:13px;">
                                <input type="checkbox" id="newProdNovelty" checked /> Бейдж «Новинка месяца»
                            </label>
                        </div>
                    </div>
                    <div style="display:flex; gap:10px;">
                        <button type="submit" class="btn-primary-solid" style="max-width:280px;">Сохранить и опубликовать товар</button>
                        <button type="button" class="btn-outline" onclick="setAdminTab('products')">Отмена</button>
                    </div>
                </form>
            </div>
        `;
    } else if (state.adminTab === "csv") {
        tabContentHtml = `
            <div class="content-card">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:16px; margin-bottom:20px;">
                    <div>
                        <h3 style="font-size:20px; margin-bottom:6px;">Обмен прайс-листом через Excel (.CSV) за 3 секунды — без 1С</h3>
                        <p style="font-size:13.5px; color:var(--text-secondary); max-width:720px;">
                            Вы можете выгрузить весь текущий каталог «Азия» в таблицу Excel (<code>.csv</code>), поменять цены или остатки и загрузить обратно.
                            Если кода SKU еще нет на сайте — он автоматически создастся как новый товар!
                        </p>
                    </div>
                    <a href="/api/admin/export-csv" download="asiya_catalog_kostanay.csv" class="btn-cart" style="text-decoration:none;">
                        Скачать полный прайс в Excel (.CSV)
                    </a>
                </div>

                <div style="background:var(--bg); padding:16px; border-radius:var(--radius-md); margin-bottom:16px;">
                    <label style="font-size:13px; font-weight:700; display:block; margin-bottom:8px;">
                        Шаг 1. Выберите сохраненный файл <code>.csv</code> из Excel или вставьте строки ниже (Формат: <code>SKU;Название;Цена;СтараяЦена;Остаток;Категория;Тип</code>):
                    </label>
                    <input type="file" accept=".csv,.txt" onchange="handleCsvFileSelect(this)" style="margin-bottom:12px; font-size:13px;" />
                    <textarea id="csvImportTextarea" rows="6" style="width:100%; padding:12px; border-radius:10px; border:1.5px solid var(--border); font-family:monospace; font-size:12.5px;">2200412;Рулет сдобный маковый домашний (Пекарня «Азия», весовой);1790;2150;22.5;bakery;weighted
4870101;Фирменный формовой хлеб «Азия» горячий из печи, 600 г;190;;120;bakery;piece
2200991;Пирог домашний курник с курицей и картофелем (Пекарня «Азия»);2890;3290;14.0;bakery;weighted</textarea>
                </div>

                <button class="btn-primary-solid" style="max-width:340px;" onclick="submitCsvImport()">
                    Загрузить прайс и обновить витрину
                </button>
            </div>
        `;
    } else if (state.adminTab === "orders_cakes") {
        tabContentHtml = `
            <div class="content-card">
                <h3 style="font-size:19px; margin-bottom:12px;">Индивидуальные заявки на праздничные торты (${state.cakeOrders.length})</h3>
                <div class="admin-table-wrap" style="margin-bottom:24px;">
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>№ Заявки / Дата</th>
                                <th>Клиент / Телефон WhatsApp</th>
                                <th>Повод и Начинка</th>
                                <th>Вес / Филиал</th>
                                <th>Надпись и декор</th>
                                <th>Статус кондитера</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${state.cakeOrders
                                .map(
                                    (c) => `
                                <tr>
                                    <td><strong>${c.id}</strong><br/><span style="font-size:11.5px; color:var(--text-muted);">${c.createdAt}</span></td>
                                    <td><strong>${c.customerName}</strong><br/><span style="color:var(--brand); font-weight:700;">${c.customerPhone}</span></td>
                                    <td><strong>${c.event}</strong><br/><span style="font-size:12px; color:var(--text-secondary);">${c.filling}</span></td>
                                    <td><strong>${c.weightKg} кг</strong><br/><span style="font-size:11.5px; color:var(--text-muted);">${c.storeName}</span></td>
                                    <td style="max-width:240px; font-size:12px;">${c.notes || "Без особых примечаний"}</td>
                                    <td>
                                        <select class="sort-select" onchange="updateCakeOrderStatus('${c.id}', this.value)">
                                            ${["Новая заявка", "Согласовано в WhatsApp", "В работе у кондитера", "Готов к выдаче"]
                                                .map((st) => `<option value="${st}" ${c.status === st ? "selected" : ""}>${st}</option>`)
                                                .join("")}
                                        </select>
                                    </td>
                                </tr>
                            `
                                )
                                .join("")}
                        </tbody>
                    </table>
                </div>

                <h3 style="font-size:19px; margin-bottom:10px;">Настройка мгновенных уведомлений в Telegram и управление демо-базой</h3>
                <div class="form-grid" style="margin-top:12px;">
                    <div class="form-group">
                        <label>Telegram Bot Token (от @BotFather, необязательно)</label>
                        <input type="text" id="admTgToken" placeholder="Например: 7123456789:AAH..." />
                    </div>
                    <div class="form-group">
                        <label>Telegram Chat ID группы сборщиков / менеджеров «Азия»</label>
                        <input type="text" id="admTgChatId" placeholder="Например: -1001987654321" />
                    </div>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
                    <div style="display:flex; gap:10px; flex-wrap:wrap;">
                        <button class="btn-outline" onclick="saveTelegramSettings(false)">Сохранить настройки Telegram</button>
                        <button class="btn-outline" onclick="saveTelegramSettings(true)">Отправить тестовый заказ в Telegram</button>
                    </div>
                    <button class="btn-outline" style="color:#b91c1c; border-color:#fecaca;" onclick="resetServerDemoDatabase()">
                        Сбросить демо-базу к начальному состоянию
                    </button>
                </div>
            </div>
        `;
    } else if (state.adminTab === "analytics") {
        const lowStockProducts = PRODUCTS.filter((p) => {
            const inv = p.inventory[state.currentStoreId];
            return inv && inv.stock <= 22;
        });

        tabContentHtml = `
            <div class="content-card">
                <h3 style="font-size:19px; margin-bottom:6px;">Сводная аналитика по всем 6 супермаркетам «Азия» в г. Костанай</h3>
                <p style="font-size:13px; color:var(--text-muted); margin-bottom:16px;">
                    Мониторинг товарных запасов, оценки складских остатков и заказов по каждому филиалу сети в реальном времени.
                </p>
                <div class="admin-table-wrap" style="margin-bottom:24px;">
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>Филиал супермаркета «Азия»</th>
                                <th>Район / График</th>
                                <th>Товаров в наличии</th>
                                <th>Оценка товарного запаса</th>
                                <th>Заказы филиала</th>
                                <th>Управление складом</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${STORES.map((st) => {
                                let inStockCount = 0;
                                let stockValueKzt = 0;
                                PRODUCTS.forEach((p) => {
                                    const inv = p.inventory[st.id];
                                    if (inv && inv.stock > 0) {
                                        inStockCount++;
                                        stockValueKzt += Math.round(inv.price * inv.stock);
                                    }
                                });
                                const branchOrders = state.orders.filter((o) => Number(o.storeId) === st.id).length;
                                const isCurrent = st.id === state.currentStoreId;
                                return `
                                    <tr style="background:${isCurrent ? "var(--brand-soft)" : "#ffffff"};">
                                        <td>
                                            <strong>${st.name}</strong>
                                            ${isCurrent ? `<span style="font-size:11px; color:var(--brand); font-weight:800; display:block;">✓ Выбран сейчас</span>` : ""}
                                        </td>
                                        <td style="font-size:12px; color:var(--text-secondary);">
                                            ${st.shortName}<br/><span style="color:var(--text-muted);">${st.schedule}</span>
                                        </td>
                                        <td><strong>${inStockCount} из ${PRODUCTS.length} SKU</strong></td>
                                        <td><strong style="color:var(--brand-dark);">${formatKZT(stockValueKzt)}</strong></td>
                                        <td><strong>${branchOrders} зак.</strong></td>
                                        <td>
                                            <button class="btn-outline" style="padding:6px 12px; font-size:12px;" onclick="changeStore(${st.id}); setAdminTab('products');">
                                                Открыть прайс склада →
                                            </button>
                                        </td>
                                    </tr>
                                `;
                            }).join("")}
                        </tbody>
                    </table>
                </div>

                <h3 style="font-size:18px; margin-bottom:6px;">Контроль запасов: требуют пополнения или новой выпечки на складе «${store.shortName}» (${lowStockProducts.length})</h3>
                <p style="font-size:13px; color:var(--text-muted); margin-bottom:14px;">
                    Позиции с остатком менее 22 кг / шт. Нажмите «+ Пополнить партию», чтобы мгновенно оприходовать выпуск цеха или поставку.
                </p>
                <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:12px;">
                    ${lowStockProducts
                        .map((lp) => {
                            const inv = lp.inventory[state.currentStoreId];
                            return `
                            <div style="border:1px solid var(--border); border-radius:14px; padding:12px 14px; display:flex; justify-content:space-between; align-items:center; gap:10px; background:var(--bg);">
                                <div>
                                    <strong style="font-size:13px; display:block; line-height:1.25;">${lp.name}</strong>
                                    <span style="font-size:12px; color:#b45309; font-weight:700;">
                                        Остаток: ${lp.unitType === "weighted" ? inv.stock.toFixed(1) + " кг" : inv.stock + " шт"}
                                    </span>
                                </div>
                                <button class="btn-outline" style="padding:6px 12px; font-size:12px; white-space:nowrap; border-color:var(--brand); color:var(--brand);" onclick="quickRestockProduct(${lp.id}, 30)">
                                    +30 ${lp.unitType === "weighted" ? "кг" : "шт"}
                                </button>
                            </div>
                        `;
                        })
                        .join("")}
                </div>
            </div>
        `;
    } else if (state.adminTab === "promos") {
        tabContentHtml = `
            <div class="content-card">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px; margin-bottom:20px; padding-bottom:16px; border-bottom:1px solid var(--border);">
                    <div>
                        <h3 style="font-size:20px; margin-bottom:4px;">🌙 Вечерняя распродажа пекарни и кулинарии (−20% после 20:00)</h3>
                        <p style="font-size:13.5px; color:var(--text-secondary); margin:0;">
                            В 1 клик устанавливает скидку −20% на свежую выпечку и домашние салаты сегодняшней выработки во всех 6 филиалах Костаная.
                        </p>
                    </div>
                    <button type="button" class="btn-primary-solid" style="width:auto; padding:11px 18px;" onclick="activateEveningBakeryDiscount()">
                        🔥 Включить вечернюю скидку −20% на пекарню и кулинарию
                    </button>
                </div>

                <h3 style="font-size:18px; margin-bottom:10px;">Активные промокоды покупателей (${Object.keys(PROMO_CODES).length})</h3>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; margin-bottom:20px;">
                    ${Object.values(PROMO_CODES)
                        .map(
                            (pr) => `
                        <div style="background:var(--bg); border:1px solid var(--border); border-radius:14px; padding:14px;">
                            <span class="bento-pill" style="background:var(--brand-soft); color:var(--brand-dark); margin-bottom:6px;">${pr.code}</span>
                            <div style="font-size:13.5px; font-weight:700;">${pr.label}</div>
                        </div>
                    `
                        )
                        .join("")}
                </div>

                <form onsubmit="createCustomPromoCode(event)" style="background:var(--bg); border:1px solid var(--border); border-radius:16px; padding:16px;">
                    <h4 style="font-size:15px; margin:0 0 10px;">+ Создать новый промокод для акций в Instagram / 2ГИС / WhatsApp</h4>
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:10px; align-items:end;">
                        <div class="form-group">
                            <label>Код промокода</label>
                            <input type="text" id="newPromoCodeInput" placeholder="Например: КОСТАНАЙ15" required />
                        </div>
                        <div class="form-group">
                            <label>Скидка (%)</label>
                            <input type="number" id="newPromoPctInput" value="15" min="3" max="50" required />
                        </div>
                        <div class="form-group">
                            <label>Описание акции</label>
                            <input type="text" id="newPromoLabelInput" value="Праздничная скидка 15% для жителей Костаная" required />
                        </div>
                        <button type="submit" class="btn-add" style="height:40px;">Сохранить промокод</button>
                    </div>
                </form>
            </div>
        `;
    }

    container.innerHTML = `
        <div class="content-card" style="background:linear-gradient(135deg, #0f172a 0%, #1e293b 100%); color:#fff; border:none;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
                <div>
                    <span class="bento-pill" style="margin-bottom:8px;">
                        ● Серверная БД активна (data/asiya_db.json) · Автономный режим без 1С
                    </span>
                    <h1 style="font-size:24px; color:#fff; margin-bottom:4px;">
                        Панель управления интернет-магазином «Азия» (CMS)
                    </h1>
                    <p style="font-size:13.5px; color:#cbd5e1;">
                        Управляйте товарами, ценами, скидками, остатками 6 филиалов, прайс-листами Excel и заказами напрямую через браузер.
                    </p>
                </div>
                <div style="display:flex; gap:10px; flex-wrap:wrap;">
                    <a href="/api/admin/export-csv" download="asiya_catalog_kostanay.csv" class="btn-hero-secondary" style="text-decoration:none;">
                        Скачать прайс в Excel (.CSV)
                    </a>
                    <a href="/api/admin/export-orders-csv" download="asiya_orders_registry.csv" class="btn-hero-secondary" style="text-decoration:none;">
                        Скачать реестр заказов (.CSV)
                    </a>
                    <button class="btn-hero-primary" onclick="setAdminTab('add_product')">
                        + Добавить товар
                    </button>
                </div>
            </div>
        </div>

        <div class="admin-kpi-grid">
            <div class="admin-kpi-card">
                <div class="kpi-label">Товаров в базе каталога</div>
                <div class="kpi-value">${PRODUCTS.length} SKU</div>
                <div class="kpi-sub">Из них ${ownProdCount} — собственное производство «Азия»</div>
            </div>
            <div class="admin-kpi-card">
                <div class="kpi-label">Товаров со скидкой</div>
                <div class="kpi-value">${promoCount} акций</div>
                <div class="kpi-sub">Активный склад: ${store.shortName}</div>
            </div>
            <div class="admin-kpi-card">
                <div class="kpi-label">Заказы в системе</div>
                <div class="kpi-value">${state.orders.length} зак. · ${formatKZT(totalRevenue)}</div>
                <div class="kpi-sub">Синхронизация с терминалом сборщика</div>
            </div>
            <div class="admin-kpi-card">
                <div class="kpi-label">Праздничные торты на заказ</div>
                <div class="kpi-value">${state.cakeOrders.length} заявок</div>
                <div class="kpi-sub">Кондитерский цех «Азия»</div>
            </div>
        </div>

        <div class="admin-subnav">
            <button class="admin-tab-btn ${state.adminTab === "products" ? "active" : ""}" onclick="setAdminTab('products')">
                Товары, цены и остатки (${PRODUCTS.length})
            </button>
            <button class="admin-tab-btn ${state.adminTab === "analytics" ? "active" : ""}" onclick="setAdminTab('analytics')">
                📊 Аналитика 6 филиалов и склады
            </button>
            <button class="admin-tab-btn ${state.adminTab === "promos" ? "active" : ""}" onclick="setAdminTab('promos')">
                🎟 Промокоды и Вечерняя пекарня −20%
            </button>
            <button class="admin-tab-btn ${state.adminTab === "add_product" ? "active" : ""}" onclick="setAdminTab('add_product')">
                + Добавить новый товар
            </button>
            <button class="admin-tab-btn ${state.adminTab === "csv" ? "active" : ""}" onclick="setAdminTab('csv')">
                Импорт / Экспорт прайса из Excel (.CSV)
            </button>
            <button class="admin-tab-btn ${state.adminTab === "orders_cakes" ? "active" : ""}" onclick="setAdminTab('orders_cakes')">
                Заявки на торты (${state.cakeOrders.length}) и Настройки
            </button>
        </div>

        ${tabContentHtml}
    `;
}

async function quickRestockProduct(productId, addAmount) {
    const p = PRODUCTS.find((item) => item.id === productId);
    if (!p) return;
    const inv = p.inventory[state.currentStoreId];
    if (!inv) return;
    const nextStock = Number((inv.stock + addAmount).toFixed(1));
    try {
        await fetch("/api/admin/products", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                productId,
                storeId: state.currentStoreId,
                applyAllStores: false,
                price: inv.price,
                oldPrice: inv.oldPrice,
                stock: nextStock
            })
        });
        await syncWithServer();
        showServerToast(`📦 Склад пополнен: «${p.name}» → теперь в наличии ${nextStock}`);
    } catch (e) {}
}

// ============================================================================
// ИНТЕРАКТИВНЫЙ КАЛЬКУЛЯТОР РАЙОНОВ ДОСТАВКИ КОСТАНАЯ И АНКЕТА ВАКАНСИЙ (HR)
// ============================================================================
const KOSTANAY_DISTRICTS_MAP = {
    zhanakala: {
        storeId: 6,
        eta: "25–30 минут",
        fee: 0,
        freeFrom: 5000,
        title: "ЖК «Жана Кала» / пр. Абая / ГАИ"
    },
    center: {
        storeId: 4,
        eta: "25–35 минут",
        fee: 0,
        freeFrom: 5000,
        title: "Центр / Сити-Центр / ул. Алтынсарина"
    },
    mkr9: {
        storeId: 1,
        eta: "25–35 минут",
        fee: 0,
        freeFrom: 5000,
        title: "5, 6, 7, 8, 9 микрорайоны"
    },
    zapadny: {
        storeId: 5,
        eta: "25–35 минут",
        fee: 0,
        freeFrom: 5000,
        title: "мкр «Западный» / КЖБИ / ул. Чернышевского"
    },
    vokzal: {
        storeId: 3,
        eta: "25–35 минут",
        fee: 0,
        freeFrom: 5000,
        title: "Привокзальный район / ЖД Вокзал / ул. Б. Майлина"
    },
    sklad: {
        storeId: 2,
        eta: "30–40 минут",
        fee: 0,
        freeFrom: 5000,
        title: "Район Складской / ул. Рабочая / СХИ"
    },
    yubileyny: {
        storeId: 1,
        eta: "35–45 минут",
        fee: 500,
        freeFrom: 6000,
        title: "мкр «Юбилейный» / «Алтын Арман» / «Береке»"
    },
    ksk: {
        storeId: 4,
        eta: "35–45 минут",
        fee: 500,
        freeFrom: 6000,
        title: "КСК / Бульвар Молодежи / Курганский"
    },
    aeroport: {
        storeId: 5,
        eta: "40–50 минут",
        fee: 600,
        freeFrom: 7000,
        title: "мкр «Аэропорт» / Северо-Западный"
    },
    kunai: {
        storeId: 2,
        eta: "45–60 минут",
        fee: 800,
        freeFrom: 8000,
        title: "мкр «Кунай» / г. Тобыл (Затобольск) / п. Мичуринское"
    }
};

function calculateDeliveryZone() {
    const sel = document.getElementById("deliveryDistrictSelect");
    const box = document.getElementById("deliveryZoneResultBox");
    if (!sel || !box) return;
    const zoneKey = sel.value || "zhanakala";
    const zone = KOSTANAY_DISTRICTS_MAP[zoneKey] || KOSTANAY_DISTRICTS_MAP.zhanakala;
    const store = STORES.find((s) => s.id === zone.storeId) || STORES[0];

    box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap;">
            <div>
                <div style="font-size:11.5px; font-weight:800; color:var(--brand); text-transform:uppercase;">
                    Закрепленный хаб сборки и пекарня:
                </div>
                <div style="font-size:16px; font-weight:800; margin:2px 0;">${store.name} (${store.shortName})</div>
                <div style="font-size:12.5px; color:var(--text-secondary);">
                    ⏱ Среднее время доставки: <strong>${zone.eta}</strong> · Бесплатно от <strong>${formatKZT(zone.freeFrom)}</strong>
                </div>
            </div>
            <button type="button" class="btn-add" style="width:auto; padding:9px 14px;" onclick="selectDistrictAndShop(${store.id}, '${zone.title}')">
                Выбрать этот филиал и перейти к покупкам →
            </button>
        </div>
    `;
}

function selectDistrictAndShop(storeId, districtName) {
    changeStore(storeId);
    switchPage("catalog");
    showServerToast(`📍 Выбран филиал для района «${districtName}»`);
}

function submitJobApplication(event) {
    event.preventDefault();
    const name = (document.getElementById("hrName").value || "").trim();
    const phone = (document.getElementById("hrPhone").value || "").trim();
    const role = document.getElementById("hrRole").value;
    const branch = document.getElementById("hrBranch").value;
    const fb = document.getElementById("hrFeedbackBox");
    if (fb) {
        fb.style.display = "block";
        fb.textContent = `✅ Спасибо, ${name}! Ваша анкета на вакансию «${role}» (${branch}) передана в службу персонала ИП «ТД АЗИЯ». Мы свяжемся с вами по номеру ${phone}.`;
    }
    showServerToast(`🤝 Анкета на вакансию «${role}» отправлена в отдел кадров «Азия»!`);
    event.target.reset();
}

// ============================================================================
// ИНТЕРАКТИВНЫЕ СТОРИС-ХАЙЛАЙТЫ СУПЕРМАРКЕТА «АЗИЯ»
// ============================================================================
const STORIES_DATA = [
    {
        id: "hot_bread",
        tag: "🔥 Пекарня",
        title: "Горячий хлеб из печи каждые 2 часа",
        bg: "linear-gradient(135deg, #B45309 0%, #78350F 100%)",
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
        description: "Выпекаем фирменный формовой хлеб, багеты и сдобные рулеты с маком по немецким технологиям во всех 6 филиалах Костаная. Доставляем в термосумках!",
        productId: 201,
        ctaText: "Положить горячий хлеб в корзину (295 ₸)"
    },
    {
        id: "mechta_cake",
        tag: "🍰 Легенда с 2003 г.",
        title: "Пирожное «Мечта» и новинки тортов",
        bg: "linear-gradient(135deg, #BE185D 0%, #831843 100%)",
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
        description: "Любимое костанайцами бисквитно-кремовое пирожное «Мечта», торты «Красный бархат», «Сникерс» и «Наполеон» сегодняшней выработки.",
        productId: 203,
        ctaText: "Добавить пирожное «Мечта» в корзину"
    },
    {
        id: "evening_discount",
        tag: "🌙 Выгода −20%",
        title: "Промокод АЗИЯ10 на всю корзину",
        bg: "linear-gradient(135deg, #0A8754 0%, #064E3B 100%)",
        image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
        description: "Используйте промокод АЗИЯ10 при оформлении заказа и получите скидку 10% на всю корзину, включая домашнюю кулинарию и выпечку!",
        promoCode: "АЗИЯ10",
        ctaText: "Активировать промокод АЗИЯ10 (−10%)"
    },
    {
        id: "kostanay_pride",
        tag: "🍬 Костанайское",
        title: "«Баян Сулу», «ДЕП», «Село Лесное» и «Корона»",
        bg: "linear-gradient(135deg, #1D4ED8 0%, #1E3A8A 100%)",
        image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=800&q=80",
        description: "Прямые ежедневные поставки с лучших предприятий Костанайской области по честным ценам от производителя.",
        productId: 205,
        ctaText: "Добавить молоко «ДЕП» 3,2% в корзину"
    },
    {
        id: "szpt_tobol",
        tag: "🌾 Стабфонд СЗПТ",
        title: "Социальные цены с АО «СПК Тобол»",
        bg: "linear-gradient(135deg, #0F766E 0%, #134E4A 100%)",
        image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80",
        description: "Мука «Корона», подсолнечное масло, гречка, рис, сахар, картофель и овощи первой необходимости с минимальной торговой надбавкой.",
        productId: 233,
        ctaText: "Добавить муку «Корона» 2 кг (СЗПТ)"
    }
];

function renderStoriesHighlights() {
    const bar = document.getElementById("storiesCarouselBar");
    if (!bar) return;
    bar.innerHTML = STORIES_DATA.map(
        (st, idx) => `
        <div class="story-highlight-pill" style="background:${st.bg};" onclick="openStoryModal(${idx})">
            <span class="story-pill-tag">${st.tag}</span>
            <strong>${st.title}</strong>
        </div>
    `
    ).join("");
}

function openStoryModal(idx) {
    const st = STORIES_DATA[idx] || STORIES_DATA[0];
    const prevIdx = (idx - 1 + STORIES_DATA.length) % STORIES_DATA.length;
    const nextIdx = (idx + 1) % STORIES_DATA.length;
    const body = document.getElementById("storyViewerBody");
    if (!body) return;

    body.innerHTML = `
        <div style="position:relative; background:#0f172a; color:#fff;">
            <div style="display:flex; gap:4px; padding:12px 14px 0;">
                ${STORIES_DATA.map(
                    (_, i) => `
                    <div style="flex:1; height:4px; border-radius:99px; background:${i <= idx ? "#10b981" : "rgba(255,255,255,0.28)"};"></div>
                `
                ).join("")}
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 16px;">
                <span style="font-size:12px; font-weight:800; background:rgba(255,255,255,0.16); padding:4px 10px; border-radius:99px;">${st.tag}</span>
                <button class="close-btn" style="background:rgba(255,255,255,0.18); color:#fff;" onclick="closeStoryModal()">✕</button>
            </div>
            <div style="height:230px; overflow:hidden;">
                <img src="${st.image}" alt="${st.title}" style="width:100%; height:100%; object-fit:cover;" />
            </div>
            <div style="padding:20px;">
                <h3 style="font-size:21px; font-weight:900; margin:0 0 8px;">${st.title}</h3>
                <p style="font-size:14px; color:#cbd5e1; line-height:1.5; margin:0 0 18px;">${st.description}</p>
                <button class="btn-primary-solid" style="margin-bottom:12px;" onclick="${
                    st.promoCode
                        ? `applyPromoCode('${st.promoCode}'); closeStoryModal();`
                        : `changeCartQty(${st.productId}, 1); closeStoryModal(); showServerToast('Добавлено в корзину из сторис!');`
                }">
                    ${st.ctaText}
                </button>
                <div style="display:flex; justify-content:space-between; gap:10px;">
                    <button class="btn-outline" style="flex:1; background:rgba(255,255,255,0.08); color:#fff; border-color:rgba(255,255,255,0.2);" onclick="openStoryModal(${prevIdx})">← Предыдущая</button>
                    <button class="btn-outline" style="flex:1; background:rgba(255,255,255,0.08); color:#fff; border-color:rgba(255,255,255,0.2);" onclick="openStoryModal(${nextIdx})">Следующая →</button>
                </div>
            </div>
        </div>
    `;
    document.getElementById("storyViewerModal").classList.add("open");
}

function closeStoryModal() {
    document.getElementById("storyViewerModal").classList.remove("open");
}

// ============================================================================
// КУЛИНАРНЫЕ РЕЦЕПТЫ ОТ ШЕФ-ПОВАРА «АЗИЯ» С КОРЗИНОЙ ИНГРЕДИЕНТОВ В 1 КЛИК
// ============================================================================
const CHEF_RECIPES = [
    {
        id: "manty_feast",
        title: "Домашние манты с рубленой говядиной и фермерской сметаной",
        time: "35 мин",
        servings: "4 порции",
        image: "https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=700&q=80",
        steps: [
            "Вскипятите подсоленную воду в мантоварке или пароварке, смажьте ярусы сливочным маслом «Село Лесное».",
            "Выложите манты ручной лепки «Азия» и готовьте на пару 35 минут.",
            "Подавайте горячими со сметаной «Село Лесное» 20%, свежей зеленью и горячим формовым хлебом «Азия»."
        ],
        ingredients: [
            { productId: 221, qty: 1 },
            { productId: 227, qty: 1 },
            { productId: 206, qty: 1 },
            { productId: 201, qty: 1 }
        ]
    },
    {
        id: "sunday_pancakes",
        title: "Семейный завтрак: блинчики с творогом, ягодами и каймаком",
        time: "10 мин",
        servings: "3 порции",
        image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=700&q=80",
        steps: [
            "Разогрейте домашние блинчики с творогом «Азия» на сливочном масле до золотистой корочки (5–7 минут).",
            "Подайте с деревенским каймаком / сметаной и чашечкой горячего кенийского чая «Ассам»."
        ],
        ingredients: [
            { productId: 220, qty: 0.6 },
            { productId: 320, qty: 1 },
            { productId: 341, qty: 1 }
        ]
    },
    {
        id: "festive_table",
        title: "Праздничный стол за 15 минут: «Цезарь», рулет с маком и торт",
        time: "15 мин",
        servings: "5 порций",
        image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=700&q=80",
        steps: [
            "Сервируйте свежий салат «Цезарь с куриным филе» и домашний салат «Оливье» из кулинарного цеха «Азия».",
            "На горячее подайте запеченное филе курицы под сырной шапочкой.",
            "К чаю нарежьте сдобный маковый рулет и легендарное пирожное «Мечта»."
        ],
        ingredients: [
            { productId: 104, qty: 0.6 },
            { productId: 217, qty: 0.6 },
            { productId: 101, qty: 0.5 },
            { productId: 203, qty: 1 }
        ]
    }
];

function renderChefRecipes(showRecipes) {
    const container = document.getElementById("recipesShowcaseSection");
    if (!container) return;
    if (!showRecipes) {
        container.innerHTML = "";
        return;
    }

    container.innerHTML = `
        <div class="bundles-section-box">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div>
                    <h3 style="font-size:18px; font-weight:800; letter-spacing:-0.02em; margin:0;">
                        👨‍🍳 Что приготовить сегодня? Рецепты от шеф-повара «Азия»
                    </h3>
                    <span style="font-size:12.5px; color:var(--text-muted);">
                        Откройте пошаговый рецепт или добавьте все нужные ингредиенты в корзину одним нажатием
                    </span>
                </div>
            </div>

            <div class="recipes-grid">
                ${CHEF_RECIPES.map((rc) => {
                    let totalCost = 0;
                    rc.ingredients.forEach(({ productId, qty }) => {
                        const prod = PRODUCTS.find((p) => p.id === productId);
                        if (prod && prod.inventory[state.currentStoreId]) {
                            totalCost += Math.round(prod.inventory[state.currentStoreId].price * qty);
                        }
                    });
                    return `
                        <div class="recipe-card">
                            <div>
                                <div class="recipe-card-cover" onclick="openRecipeModal('${rc.id}')">
                                    <img src="${rc.image}" alt="${rc.title}" loading="lazy" />
                                    <span class="recipe-time-badge">⏱ ${rc.time} · ${rc.servings}</span>
                                </div>
                                <div style="padding:12px 14px 8px;">
                                    <h4 style="font-size:14.5px; font-weight:800; margin:0 0 6px; line-height:1.28; cursor:pointer;" onclick="openRecipeModal('${rc.id}')">
                                        ${rc.title}
                                    </h4>
                                    <span style="font-size:12px; color:var(--brand); font-weight:700; cursor:pointer;" onclick="openRecipeModal('${rc.id}')">
                                        Смотреть рецепт и состав (${rc.ingredients.length} ингр.) →
                                    </span>
                                </div>
                            </div>
                            <div style="padding:10px 14px 14px; display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border-subtle);">
                                <div>
                                    <span style="font-size:11px; color:var(--text-muted); display:block;">Все ингредиенты:</span>
                                    <strong style="font-size:15.5px; font-weight:800;">${formatKZT(totalCost)}</strong>
                                </div>
                                <button class="btn-add" style="width:auto; padding:8px 12px;" onclick="addRecipeToCart('${rc.id}')">
                                    + Купить набор
                                </button>
                            </div>
                        </div>
                    `;
                }).join("")}
            </div>
        </div>
    `;
}

function openRecipeModal(recipeId) {
    const rc = CHEF_RECIPES.find((r) => r.id === recipeId);
    if (!rc) return;
    document.getElementById("recipeDetailModalTitle").textContent = rc.title;
    const body = document.getElementById("recipeDetailModalBody");

    let totalCost = 0;
    const ingRows = rc.ingredients
        .map(({ productId, qty }) => {
            const p = PRODUCTS.find((item) => item.id === productId);
            if (!p || !p.inventory[state.currentStoreId]) return "";
            const linePrice = Math.round(p.inventory[state.currentStoreId].price * qty);
            totalCost += linePrice;
            return `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 12px; border-bottom:1px solid var(--border);">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <img src="${p.image}" alt="" style="width:40px; height:40px; border-radius:8px; object-fit:cover;" />
                        <div>
                            <strong style="font-size:13.5px;">${p.name}</strong>
                            <div style="font-size:12px; color:var(--text-muted);">${p.unitType === "weighted" ? formatWeight(qty) : qty + " шт"}</div>
                        </div>
                    </div>
                    <strong>${formatKZT(linePrice)}</strong>
                </div>
            `;
        })
        .join("");

    body.innerHTML = `
        <div style="border-radius:16px; overflow:hidden; height:200px; margin-bottom:14px;">
            <img src="${rc.image}" alt="${rc.title}" style="width:100%; height:100%; object-fit:cover;" />
        </div>
        <div style="display:flex; gap:10px; margin-bottom:14px;">
            <span class="bento-pill" style="background:var(--brand-soft); color:var(--brand-dark);">⏱ Время: ${rc.time}</span>
            <span class="bento-pill" style="background:var(--bg); color:var(--text);">🍽 ${rc.servings}</span>
        </div>
        <h4 style="font-size:15px; margin-bottom:8px;">Ингредиенты из каталога «Азия»:</h4>
        <div style="border:1px solid var(--border); border-radius:12px; overflow:hidden; margin-bottom:16px;">
            ${ingRows}
        </div>
        <h4 style="font-size:15px; margin-bottom:8px;">Пошаговое приготовление и подача:</h4>
        <ol style="padding-left:18px; font-size:13.5px; color:var(--text-secondary); display:flex; flex-direction:column; gap:8px; margin-bottom:18px;">
            ${rc.steps.map((s) => `<li>${s}</li>`).join("")}
        </ol>
        <button class="btn-primary-solid" onclick="addRecipeToCart('${rc.id}'); closeRecipeModal();">
            Добавить все ингредиенты в корзину за ${formatKZT(totalCost)}
        </button>
    `;
    document.getElementById("recipeDetailModal").classList.add("open");
}

function closeRecipeModal() {
    document.getElementById("recipeDetailModal").classList.remove("open");
}

function addRecipeToCart(recipeId) {
    const rc = CHEF_RECIPES.find((r) => r.id === recipeId);
    if (!rc) return;
    rc.ingredients.forEach(({ productId, qty }) => {
        const p = PRODUCTS.find((item) => item.id === productId);
        if (!p) return;
        const stepGrams = p.unitType === "weighted" ? p.defaultStepGrams || 500 : null;
        const current = state.cart[p.id] ? state.cart[p.id].quantity : 0;
        state.cart[p.id] = {
            quantity: Number((current + qty).toFixed(3)),
            stepGrams
        };
    });
    renderFeaturedWeightedCard();
    renderCatalog();
    renderProductionShowcase();
    updateHeaderSummary();
    renderProfileModalBody();
    showServerToast(`👨‍🍳 Все ингредиенты рецепта «${rc.title}» добавлены в корзину!`);
}

// ============================================================================
// ПЕЧАТЬ ОФИЦИАЛЬНОГО СЧЕТА НА ОПЛАТУ ДЛЯ ЮР. ЛИЦ И ИП (B2B С НДС 12%)
// ============================================================================
function printB2bInvoice() {
    const summary = calculateCartSummary();
    const bin = (document.getElementById("b2bBinInput") && document.getElementById("b2bBinInput").value) || state.user.b2bBin || "180440021954";
    const company = (document.getElementById("b2bCompanyInput") && document.getElementById("b2bCompanyInput").value) || state.user.b2bCompany || "ТОО «Костанай Агро Сервис»";
    const invoiceNum = `СФ-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const vatAmount = Math.round((summary.finalTotal * 12) / 112);

    const win = window.open("", "_blank", "width=820,height=860");
    if (!win) {
        alert("Разрешите всплывающие окна для печати Счета на оплату.");
        return;
    }

    const rowsHtml = summary.detailedItems
        .map(
            ({ product, inv, quantity, lineTotal }, idx) => `
        <tr>
            <td style="padding:7px; border:1px solid #cbd5e1; text-align:center;">${idx + 1}</td>
            <td style="padding:7px; border:1px solid #cbd5e1;">${product.sku}</td>
            <td style="padding:7px; border:1px solid #cbd5e1;"><strong>${product.name}</strong></td>
            <td style="padding:7px; border:1px solid #cbd5e1; text-align:center;">${product.unitType === "weighted" ? formatWeight(quantity) : quantity + " шт"}</td>
            <td style="padding:7px; border:1px solid #cbd5e1; text-align:right;">${formatKZT(inv.price)}</td>
            <td style="padding:7px; border:1px solid #cbd5e1; text-align:right;"><strong>${formatKZT(lineTotal)}</strong></td>
        </tr>
    `
        )
        .join("");

    win.document.write(`
        <!DOCTYPE html>
        <html lang="ru">
        <head>
            <meta charset="UTF-8" />
            <title>Счет на оплату № ${invoiceNum} — ИП «ТД АЗИЯ»</title>
            <style>
                body { font-family: Arial, sans-serif; color: #0f172a; padding: 28px; font-size: 13px; }
                table { width: 100%; border-collapse: collapse; margin-top: 14px; }
            </style>
        </head>
        <body>
            <div style="border-bottom:2px solid #0f172a; padding-bottom:12px; margin-bottom:16px; display:flex; justify-content:space-between;">
                <div>
                    <h2 style="margin:0 0 4px;">Поставщик: ИП «ТД АЗИЯ» (Сеть супермаркетов «Азия»)</h2>
                    <div>Руководитель: Мамедов Октай Джанымович · <strong>ИИН/БИН: 691020300063</strong></div>
                    <div>Свидетельство плательщика НДС (с 01.10.2022) · Юр. адрес: РК, г. Костанай, пр. Абая, 111</div>
                    <div>Филиал отгрузки: ${summary.store.name} (${summary.store.address}) · E-mail: iptd_aziya69@mail.ru</div>
                </div>
                <div style="text-align:right;">
                    <h3 style="margin:0;">СЧЕТ НА ОПЛАТУ № ${invoiceNum}</h3>
                    <div>от ${new Date().toLocaleDateString("ru-RU")} г.</div>
                </div>
            </div>

            <div style="background:#f8fafc; border:1px solid #cbd5e1; padding:12px; border-radius:8px; margin-bottom:14px;">
                <strong>Покупатель (Грузополучатель):</strong> ${company} · <strong>БИН/ИИН:</strong> ${bin}<br/>
                <strong>Адрес доставки / получения:</strong> ${summary.isDelivery ? state.user.address : summary.store.address}
            </div>

            <table>
                <thead>
                    <tr style="background:#f1f5f9;">
                        <th style="padding:7px; border:1px solid #cbd5e1;">№</th>
                        <th style="padding:7px; border:1px solid #cbd5e1;">Код 1С</th>
                        <th style="padding:7px; border:1px solid #cbd5e1; text-align:left;">Наименование товара</th>
                        <th style="padding:7px; border:1px solid #cbd5e1;">Кол-во / Вес</th>
                        <th style="padding:7px; border:1px solid #cbd5e1; text-align:right;">Цена с НДС</th>
                        <th style="padding:7px; border:1px solid #cbd5e1; text-align:right;">Сумма</th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsHtml}
                </tbody>
            </table>

            <div style="margin-top:16px; text-align:right; font-size:14px; line-height:1.7;">
                <div>Доставка: <strong>${formatKZT(summary.deliveryFee)}</strong></div>
                <div style="font-size:17px;"><strong>Всего к оплате: ${formatKZT(summary.finalTotal)}</strong></div>
                <div style="color:#475569; font-size:12.5px;">В том числе НДС 12%: <strong>${formatKZT(vatAmount)}</strong></div>
            </div>

            <div style="margin-top:26px; display:flex; justify-content:space-between; border-top:1px dashed #94a3b8; padding-top:16px;">
                <div>Руководитель ИП «ТД АЗИЯ»: ______________________ / Мамедов О. Д. /</div>
                <div>М.П. · ЭСФ и АВР выставляются в ИС ЭСФ РК</div>
            </div>
            <script>window.onload = function() { window.print(); };<\/script>
        </body>
        </html>
    `);
    win.document.close();
}

// ============================================================================
// ПЕРЕКЛЮЧАТЕЛЬ ЯЗЫКА РУС / ҚАЗ, ВИДЖЕТ ПОМОЩИ 24/7 И ВЕЧЕРНЯЯ СКИДКА −20%
// ============================================================================
function setSiteLanguage(lang) {
    state.lang = lang;
    const isKz = lang === "kz";
    const btnRu = document.getElementById("langBtnRu");
    const btnKz = document.getElementById("langBtnKz");
    if (btnRu) btnRu.classList.toggle("active", !isKz);
    if (btnKz) btnKz.classList.toggle("active", isKz);

    const sub = document.querySelector(".logo-subtitle");
    if (sub) sub.textContent = isKz ? "Қостанай · 2003 ж. бастап" : "Костанай · с 2003 г.";

    const delBtn = document.getElementById("modeDeliveryBtn");
    const pickBtn = document.getElementById("modePickupBtn");
    if (delBtn) delBtn.textContent = isKz ? "Жеткізу 30–45 мин" : "Доставка 30–45 мин";
    if (pickBtn) pickBtn.textContent = isKz ? "Алып кету" : "Самовывоз";

    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.placeholder = isKz
            ? "100+ тауар ішінен іздеу: ыстық нан, Баян Сұлу, ДЕП сүті, тұшпара..."
            : "Найти среди 100+ товаров: горячий хлеб, конфеты Баян Сулу, молоко ДЕП, пельмени...";
    }

    const profLbl = document.getElementById("headerProfileBtnLabel");
    if (profLbl) profLbl.textContent = isKz ? "Жеке кабинет" : "Личный кабинет";

    const navLabels = isKz
        ? {
              catalog: "Азық-түлік витринасы",
              production: "Наубайхана және торттар",
              stores: "Қостанайдағы 6 филиал",
              delivery: "Жеткізу және төлем",
              about: "«Азия» желісі туралы",
              profile: "«Азия Клуб» кабинеті"
          }
        : {
              catalog: "Витрина продуктов",
              production: "Пекарня и Торты на заказ",
              stores: "6 супермаркетов в Костанае",
              delivery: "Доставка и оплата",
              about: "О сети «Азия» (с 2003 г.)",
              profile: "Личный кабинет «Азия Клуб»"
          };

    Object.entries(navLabels).forEach(([pageKey, label]) => {
        const btn = document.querySelector(`.nav-links-group .nav-tab-btn[data-page="${pageKey}"]`);
        if (btn) btn.textContent = label;
    });

    showServerToast(isKz ? "🇰🇿 Тіл қазақ тіліне ауыстырылды (ҚАЗ)" : "🇷🇺 Язык интерфейса переключен на русский (РУС)");
}

function toggleQuickHelpPopup() {
    const popup = document.getElementById("quickHelpPopup");
    if (!popup) return;
    popup.style.display = popup.style.display === "none" ? "block" : "none";
}

function toggleBorderBarcode() {
    state.user.showFullBarcode = true;
    renderProfileModalBody();
}

function createCustomPromoCode(event) {
    event.preventDefault();
    const code = (document.getElementById("newPromoCodeInput").value || "").trim().toUpperCase();
    const pct = Number(document.getElementById("newPromoPctInput").value) || 15;
    const label = (document.getElementById("newPromoLabelInput").value || "").trim();
    if (!code) return;
    PROMO_CODES[code] = {
        code,
        type: "percent",
        value: pct,
        label
    };
    renderAdminPanel();
    showServerToast(`🎟 Новый промокод «${code}» (−${pct}%) активирован для покупателей!`);
}

async function activateEveningBakeryDiscount() {
    let count = 0;
    for (const p of PRODUCTS) {
        if (p.category === "bakery" || p.category === "culinary") {
            const inv = p.inventory[state.currentStoreId];
            if (inv && !inv.oldPrice) {
                const oldP = inv.price;
                const newP = Math.round(oldP * 0.8);
                try {
                    await fetch("/api/admin/products", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            productId: p.id,
                            storeId: state.currentStoreId,
                            applyAllStores: true,
                            price: newP,
                            oldPrice: oldP,
                            stock: inv.stock
                        })
                    });
                    count++;
                } catch (e) {}
            }
        }
    }
    await syncWithServer();
    showServerToast(`🌙 Вечерняя скидка −20% установлена на ${count} товаров пекарни и кулинарии во всех 6 филиалах!`);
}

// ============================================================================
// БАНКЕТНЫЕ СЕТЫ И ФУРШЕТНОЕ МЕНЮ, СПИСКИ ПОКУПОК И ГОЛОСОВОЙ ПОИСК
// ============================================================================
const BANQUET_SETS = [
    {
        id: "dastarkhan_set",
        badge: "На 6–8 гостей · Хит для гостей",
        title: "Сет «Гостеприимный дастархан»",
        subtitle: "Горячие баурсаки из печи, слоеная самса с говядиной (4 шт), казы «Карасу-Ет», салат «Цезарь», «Оливье» и маковый рулет",
        items: [
            { productId: 302, qty: 1.0 },
            { productId: 214, qty: 4 },
            { productId: 325, qty: 0.5 },
            { productId: 104, qty: 0.6 },
            { productId: 103, qty: 0.6 },
            { productId: 101, qty: 0.8 }
        ]
    },
    {
        id: "office_birthday",
        badge: "На 8–10 коллег · В офис",
        title: "Сет «День рождения в офисе»",
        subtitle: "2 горячие пиццы «Азия», сытный пирог с курицей и грибами, 2 упаковки пирожных «Мечта», торт «Красный бархат» и морс",
        items: [
            { productId: 219, qty: 2 },
            { productId: 304, qty: 1 },
            { productId: 203, qty: 2 },
            { productId: 305, qty: 1 },
            { productId: 237, qty: 2 }
        ]
    },
    {
        id: "family_dinner_banquet",
        badge: "На 4–6 персон · Без хлопот у плиты",
        title: "Сет «Семейное застолье дома»",
        subtitle: "Плов с говядиной (1 кг), филе курицы под сырной шапочкой, салат «Сельдь под шубой», горячий хлеб и торт «Медовый»",
        items: [
            { productId: 310, qty: 1.0 },
            { productId: 217, qty: 0.8 },
            { productId: 218, qty: 0.6 },
            { productId: 201, qty: 2 },
            { productId: 204, qty: 1 }
        ]
    }
];

function renderBanquetSets() {
    const grid = document.getElementById("banquetSetsGrid");
    if (!grid) return;
    grid.innerHTML = BANQUET_SETS.map((bs) => {
        let total = 0;
        const thumbs = [];
        bs.items.forEach(({ productId, qty }) => {
            const p = PRODUCTS.find((item) => item.id === productId);
            if (p && p.inventory[state.currentStoreId]) {
                total += Math.round(p.inventory[state.currentStoreId].price * qty);
                thumbs.push(p);
            }
        });
        return `
            <div class="bundle-card">
                <div>
                    <span style="display:inline-block; font-size:10.5px; font-weight:800; color:#1D4ED8; background:#EFF6FF; padding:3px 9px; border-radius:99px; margin-bottom:8px;">
                        ${bs.badge}
                    </span>
                    <div class="bundle-thumbs-row" style="margin-bottom:8px;">
                        ${thumbs
                            .slice(0, 4)
                            .map((t) => `<img src="${t.image}" alt="${t.name}" title="${t.name}" />`)
                            .join("")}
                        <span style="font-size:11.5px; font-weight:800; color:var(--text-muted); margin-left:4px;">${bs.items.length} блюд</span>
                    </div>
                    <h4 style="font-size:15px; font-weight:800; margin:0 0 4px;">${bs.title}</h4>
                    <p style="font-size:12px; color:var(--text-secondary); line-height:1.38; margin:0;">${bs.subtitle}</p>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding-top:8px; border-top:1px solid var(--border-subtle);">
                    <div>
                        <span style="font-size:11px; color:var(--text-muted); display:block;">Весь праздничный стол:</span>
                        <strong style="font-size:16.5px; font-weight:800;">${formatKZT(total)}</strong>
                    </div>
                    <button type="button" class="btn-add" style="width:auto; padding:8px 14px;" onclick="addBanquetSetToCart('${bs.id}')">
                        + Заказать сет
                    </button>
                </div>
            </div>
        `;
    }).join("");
}

function addBanquetSetToCart(setId) {
    const bs = BANQUET_SETS.find((b) => b.id === setId);
    if (!bs) return;
    bs.items.forEach(({ productId, qty }) => {
        const p = PRODUCTS.find((item) => item.id === productId);
        if (!p) return;
        const stepGrams = p.unitType === "weighted" ? p.defaultStepGrams || 500 : null;
        const current = state.cart[p.id] ? state.cart[p.id].quantity : 0;
        state.cart[p.id] = {
            quantity: Number((current + qty).toFixed(3)),
            stepGrams
        };
    });
    renderFeaturedWeightedCard();
    renderCatalog();
    renderProductionShowcase();
    updateHeaderSummary();
    renderProfileModalBody();
    showServerToast(`🎉 Праздничный сет «${bs.title}» добавлен в корзину!`);
}

function getShoppingLists() {
    if (!state.user.shoppingLists) {
        state.user.shoppingLists = [
            {
                id: "list_morning",
                title: "☀️ Утро: горячий хлеб, молоко и яйца",
                subtitle: "Ежедневный завтрак семьи",
                isCustom: false,
                items: [
                    { productId: 201, qty: 1 },
                    { productId: 205, qty: 1 },
                    { productId: 229, qty: 1 },
                    { productId: 206, qty: 1 }
                ]
            },
            {
                id: "list_weekend",
                title: "🛒 Закупка на выходные",
                subtitle: "Пельмени, салаты, фрукты и чай с «Мечтой»",
                isCustom: false,
                items: [
                    { productId: 207, qty: 1 },
                    { productId: 104, qty: 0.5 },
                    { productId: 203, qty: 1 },
                    { productId: 105, qty: 1.0 },
                    { productId: 341, qty: 1 }
                ]
            }
        ];
    }
    return state.user.shoppingLists;
}

function saveCurrentCartAsList() {
    const entries = Object.entries(state.cart);
    if (entries.length === 0) {
        showServerToast("Сначала добавьте товары в корзину");
        return;
    }
    const name = prompt("Введите название для вашего списка покупок:", `Мой список (${entries.length} тов.)`);
    if (!name) return;
    const lists = getShoppingLists();
    lists.unshift({
        id: `list_${Date.now()}`,
        title: `📋 ${name.trim()}`,
        subtitle: `Сохранено покупателем · ${entries.length} поз.`,
        isCustom: true,
        items: entries.map(([pid, obj]) => ({ productId: Number(pid), qty: obj.quantity }))
    });
    renderProfileModalBody();
    showServerToast(`💾 Список «${name.trim()}» сохранен в личном кабинете «Азия Клуб»!`);
}

function applyShoppingList(listId) {
    const lst = getShoppingLists().find((l) => l.id === listId);
    if (!lst) return;
    lst.items.forEach(({ productId, qty }) => {
        const p = PRODUCTS.find((item) => item.id === productId);
        if (!p) return;
        const stepGrams = p.unitType === "weighted" ? p.defaultStepGrams || 500 : null;
        const current = state.cart[p.id] ? state.cart[p.id].quantity : 0;
        state.cart[p.id] = {
            quantity: Number((current + qty).toFixed(3)),
            stepGrams
        };
    });
    renderFeaturedWeightedCard();
    renderCatalog();
    renderProductionShowcase();
    updateHeaderSummary();
    renderProfileModalBody();
    showServerToast(`🛒 Список «${lst.title}» загружен в корзину!`);
}

function deleteShoppingList(listId) {
    state.user.shoppingLists = getShoppingLists().filter((l) => l.id !== listId);
    renderProfileModalBody();
    showServerToast("Список покупок удален");
}

function startVoiceSearch() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const input = document.getElementById("searchInput");
    const btn = document.getElementById("voiceSearchBtn");
    if (SpeechRec) {
        const rec = new SpeechRec();
        rec.lang = "ru-RU";
        rec.interimResults = false;
        if (btn) btn.style.background = "#fecaca";
        showServerToast("🎙️ Говорите название товара (например: «горячий хлеб» или «молоко ДЕП»)...");
        rec.onresult = (e) => {
            const text = e.results[0][0].transcript;
            if (input) {
                input.value = text;
                switchPage("catalog");
                renderCatalog();
                renderSearchDropdown();
                openSearchDropdown();
            }
            if (btn) btn.style.background = "var(--brand-soft)";
        };
        rec.onerror = () => {
            if (btn) btn.style.background = "var(--brand-soft)";
        };
        rec.onend = () => {
            if (btn) btn.style.background = "var(--brand-soft)";
        };
        rec.start();
    } else {
        const sample = prompt(
            "🎙️ Голосовой поиск по каталогу «Азия» (введите или подтвердите голосовой запрос):",
            "горячий хлеб"
        );
        if (sample && input) {
            input.value = sample.trim();
            switchPage("catalog");
            renderCatalog();
            renderSearchDropdown();
            openSearchDropdown();
        }
    }
}

// ============================================================================
// ПЕРЕКЛЮЧАТЕЛЬ ЯЗЫКА РУС / ҚАЗ, ВИДЖЕТ ПОМОЩИ 24/7 И ВЕЧЕРНЯЯ СКИДКА −20%
// ============================================================================
function setSiteLanguage(lang) {
    state.lang = lang;
    const isKz = lang === "kz";
    const btnRu = document.getElementById("langBtnRu");
    const btnKz = document.getElementById("langBtnKz");
    if (btnRu) btnRu.classList.toggle("active", !isKz);
    if (btnKz) btnKz.classList.toggle("active", isKz);

    const sub = document.querySelector(".logo-subtitle");
    if (sub) sub.textContent = isKz ? "Қостанай · 2003 ж. бастап" : "Костанай · с 2003 г.";

    const delBtn = document.getElementById("modeDeliveryBtn");
    const pickBtn = document.getElementById("modePickupBtn");
    if (delBtn) delBtn.textContent = isKz ? "Жеткізу 30–45 мин" : "Доставка 30–45 мин";
    if (pickBtn) pickBtn.textContent = isKz ? "Алып кету" : "Самовывоз";

    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.placeholder = isKz
            ? "100+ тауар ішінен іздеу: ыстық нан, Баян Сұлу, ДЕП сүті, тұшпара..."
            : "Найти среди 100+ товаров: горячий хлеб, конфеты Баян Сулу, молоко ДЕП, пельмени...";
    }

    const profLbl = document.getElementById("headerProfileBtnLabel");
    if (profLbl) profLbl.textContent = isKz ? "Жеке кабинет" : "Личный кабинет";

    const navLabels = isKz
        ? {
              catalog: "Азық-түлік витринасы",
              production: "Наубайхана және торттар",
              stores: "Қостанайдағы 6 филиал",
              delivery: "Жеткізу және төлем",
              about: "«Азия» желісі туралы",
              profile: "«Азия Клуб» кабинеті"
          }
        : {
              catalog: "Витрина продуктов",
              production: "Пекарня и Торты на заказ",
              stores: "6 супермаркетов в Костанае",
              delivery: "Доставка и оплата",
              about: "О сети «Азия» (с 2003 г.)",
              profile: "Личный кабинет «Азия Клуб»"
          };

    Object.entries(navLabels).forEach(([pageKey, label]) => {
        const btn = document.querySelector(`.nav-links-group .nav-tab-btn[data-page="${pageKey}"]`);
        if (btn) btn.textContent = label;
    });

    showServerToast(isKz ? "🇰🇿 Тіл қазақ тіліне ауыстырылды (ҚАЗ)" : "🇷🇺 Язык интерфейса переключен на русский (РУС)");
}

function toggleQuickHelpPopup() {
    const popup = document.getElementById("quickHelpPopup");
    if (!popup) return;
    popup.style.display = popup.style.display === "none" ? "block" : "none";
}

function toggleBorderBarcode() {
    state.user.showFullBarcode = true;
    renderProfileModalBody();
}

function createCustomPromoCode(event) {
    event.preventDefault();
    const code = (document.getElementById("newPromoCodeInput").value || "").trim().toUpperCase();
    const pct = Number(document.getElementById("newPromoPctInput").value) || 15;
    const label = (document.getElementById("newPromoLabelInput").value || "").trim();
    if (!code) return;
    PROMO_CODES[code] = {
        code,
        type: "percent",
        value: pct,
        label
    };
    renderAdminPanel();
    showServerToast(`🎟 Новый промокод «${code}» (−${pct}%) активирован для покупателей!`);
}

async function activateEveningBakeryDiscount() {
    let count = 0;
    for (const p of PRODUCTS) {
        if (p.category === "bakery" || p.category === "culinary") {
            const inv = p.inventory[state.currentStoreId];
            if (inv && !inv.oldPrice) {
                const oldP = inv.price;
                const newP = Math.round(oldP * 0.8);
                try {
                    await fetch("/api/admin/products", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            productId: p.id,
                            storeId: state.currentStoreId,
                            applyAllStores: true,
                            price: newP,
                            oldPrice: oldP,
                            stock: inv.stock
                        })
                    });
                    count++;
                } catch (e) {}
            }
        }
    }
    await syncWithServer();
    showServerToast(`🌙 Вечерняя скидка −20% установлена на ${count} товаров пекарни и кулинарии во всех 6 филиалах!`);
}

// ============================================================================
// БАНКЕТНЫЕ СЕТЫ И ФУРШЕТНОЕ МЕНЮ, СПИСКИ ПОКУПОК И ГОЛОСОВОЙ ПОИСК
// ============================================================================
const BANQUET_SETS = [
    {
        id: "dastarkhan_set",
        badge: "На 6–8 гостей · Хит для гостей",
        title: "Сет «Гостеприимный дастархан»",
        subtitle: "Горячие баурсаки из печи, слоеная самса с говядиной (4 шт), казы «Карасу-Ет», салат «Цезарь», «Оливье» и маковый рулет",
        items: [
            { productId: 302, qty: 1.0 },
            { productId: 214, qty: 4 },
            { productId: 325, qty: 0.5 },
            { productId: 104, qty: 0.6 },
            { productId: 103, qty: 0.6 },
            { productId: 101, qty: 0.8 }
        ]
    },
    {
        id: "office_birthday",
        badge: "На 8–10 коллег · В офис",
        title: "Сет «День рождения в офисе»",
        subtitle: "2 горячие пиццы «Азия», сытный пирог с курицей и грибами, 2 упаковки пирожных «Мечта», торт «Красный бархат» и морс",
        items: [
            { productId: 219, qty: 2 },
            { productId: 304, qty: 1 },
            { productId: 203, qty: 2 },
            { productId: 305, qty: 1 },
            { productId: 237, qty: 2 }
        ]
    },
    {
        id: "family_dinner_banquet",
        badge: "На 4–6 персон · Без хлопот у плиты",
        title: "Сет «Семейное застолье дома»",
        subtitle: "Плов с говядиной (1 кг), филе курицы под сырной шапочкой, салат «Сельдь под шубой», горячий хлеб и торт «Медовый»",
        items: [
            { productId: 310, qty: 1.0 },
            { productId: 217, qty: 0.8 },
            { productId: 218, qty: 0.6 },
            { productId: 201, qty: 2 },
            { productId: 204, qty: 1 }
        ]
    }
];

function renderBanquetSets() {
    const grid = document.getElementById("banquetSetsGrid");
    if (!grid) return;
    grid.innerHTML = BANQUET_SETS.map((bs) => {
        let total = 0;
        const thumbs = [];
        bs.items.forEach(({ productId, qty }) => {
            const p = PRODUCTS.find((item) => item.id === productId);
            if (p && p.inventory[state.currentStoreId]) {
                total += Math.round(p.inventory[state.currentStoreId].price * qty);
                thumbs.push(p);
            }
        });
        return `
            <div class="bundle-card">
                <div>
                    <span style="display:inline-block; font-size:10.5px; font-weight:800; color:#1D4ED8; background:#EFF6FF; padding:3px 9px; border-radius:99px; margin-bottom:8px;">
                        ${bs.badge}
                    </span>
                    <div class="bundle-thumbs-row" style="margin-bottom:8px;">
                        ${thumbs
                            .slice(0, 4)
                            .map((t) => `<img src="${t.image}" alt="${t.name}" title="${t.name}" />`)
                            .join("")}
                        <span style="font-size:11.5px; font-weight:800; color:var(--text-muted); margin-left:4px;">${bs.items.length} блюд</span>
                    </div>
                    <h4 style="font-size:15px; font-weight:800; margin:0 0 4px;">${bs.title}</h4>
                    <p style="font-size:12px; color:var(--text-secondary); line-height:1.38; margin:0;">${bs.subtitle}</p>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding-top:8px; border-top:1px solid var(--border-subtle);">
                    <div>
                        <span style="font-size:11px; color:var(--text-muted); display:block;">Весь праздничный стол:</span>
                        <strong style="font-size:16.5px; font-weight:800;">${formatKZT(total)}</strong>
                    </div>
                    <button type="button" class="btn-add" style="width:auto; padding:8px 14px;" onclick="addBanquetSetToCart('${bs.id}')">
                        + Заказать сет
                    </button>
                </div>
            </div>
        `;
    }).join("");
}

function addBanquetSetToCart(setId) {
    const bs = BANQUET_SETS.find((b) => b.id === setId);
    if (!bs) return;
    bs.items.forEach(({ productId, qty }) => {
        const p = PRODUCTS.find((item) => item.id === productId);
        if (!p) return;
        const stepGrams = p.unitType === "weighted" ? p.defaultStepGrams || 500 : null;
        const current = state.cart[p.id] ? state.cart[p.id].quantity : 0;
        state.cart[p.id] = {
            quantity: Number((current + qty).toFixed(3)),
            stepGrams
        };
    });
    renderFeaturedWeightedCard();
    renderCatalog();
    renderProductionShowcase();
    updateHeaderSummary();
    renderProfileModalBody();
    showServerToast(`🎉 Праздничный сет «${bs.title}» добавлен в корзину!`);
}

function getShoppingLists() {
    if (!state.user.shoppingLists) {
        state.user.shoppingLists = [
            {
                id: "list_morning",
                title: "☀️ Утро: горячий хлеб, молоко и яйца",
                subtitle: "Ежедневный завтрак семьи",
                isCustom: false,
                items: [
                    { productId: 201, qty: 1 },
                    { productId: 205, qty: 1 },
                    { productId: 229, qty: 1 },
                    { productId: 206, qty: 1 }
                ]
            },
            {
                id: "list_weekend",
                title: "🛒 Закупка на выходные",
                subtitle: "Пельмени, салаты, фрукты и чай с «Мечтой»",
                isCustom: false,
                items: [
                    { productId: 207, qty: 1 },
                    { productId: 104, qty: 0.5 },
                    { productId: 203, qty: 1 },
                    { productId: 105, qty: 1.0 },
                    { productId: 341, qty: 1 }
                ]
            }
        ];
    }
    return state.user.shoppingLists;
}

function saveCurrentCartAsList() {
    const entries = Object.entries(state.cart);
    if (entries.length === 0) {
        showServerToast("Сначала добавьте товары в корзину");
        return;
    }
    const name = prompt("Введите название для вашего списка покупок:", `Мой список (${entries.length} тов.)`);
    if (!name) return;
    const lists = getShoppingLists();
    lists.unshift({
        id: `list_${Date.now()}`,
        title: `📋 ${name.trim()}`,
        subtitle: `Сохранено покупателем · ${entries.length} поз.`,
        isCustom: true,
        items: entries.map(([pid, obj]) => ({ productId: Number(pid), qty: obj.quantity }))
    });
    renderProfileModalBody();
    showServerToast(`💾 Список «${name.trim()}» сохранен в личном кабинете «Азия Клуб»!`);
}

function applyShoppingList(listId) {
    const lst = getShoppingLists().find((l) => l.id === listId);
    if (!lst) return;
    lst.items.forEach(({ productId, qty }) => {
        const p = PRODUCTS.find((item) => item.id === productId);
        if (!p) return;
        const stepGrams = p.unitType === "weighted" ? p.defaultStepGrams || 500 : null;
        const current = state.cart[p.id] ? state.cart[p.id].quantity : 0;
        state.cart[p.id] = {
            quantity: Number((current + qty).toFixed(3)),
            stepGrams
        };
    });
    renderFeaturedWeightedCard();
    renderCatalog();
    renderProductionShowcase();
    updateHeaderSummary();
    renderProfileModalBody();
    showServerToast(`🛒 Список «${lst.title}» загружен в корзину!`);
}

function deleteShoppingList(listId) {
    state.user.shoppingLists = getShoppingLists().filter((l) => l.id !== listId);
    renderProfileModalBody();
    showServerToast("Список покупок удален");
}

function startVoiceSearch() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const input = document.getElementById("searchInput");
    const btn = document.getElementById("voiceSearchBtn");
    if (SpeechRec) {
        const rec = new SpeechRec();
        rec.lang = "ru-RU";
        rec.interimResults = false;
        if (btn) btn.style.background = "#fecaca";
        showServerToast("🎙️ Говорите название товара (например: «горячий хлеб» или «молоко ДЕП»)...");
        rec.onresult = (e) => {
            const text = e.results[0][0].transcript;
            if (input) {
                input.value = text;
                switchPage("catalog");
                renderCatalog();
                renderSearchDropdown();
                openSearchDropdown();
            }
            if (btn) btn.style.background = "var(--brand-soft)";
        };
        rec.onerror = () => {
            if (btn) btn.style.background = "var(--brand-soft)";
        };
        rec.onend = () => {
            if (btn) btn.style.background = "var(--brand-soft)";
        };
        rec.start();
    } else {
        const sample = prompt(
            "🎙️ Голосовой поиск по каталогу «Азия» (введите или подтвердите голосовой запрос):",
            "горячий хлеб"
        );
        if (sample && input) {
            input.value = sample.trim();
            switchPage("catalog");
            renderCatalog();
            renderSearchDropdown();
            openSearchDropdown();
        }
    }
}

window.addEventListener("DOMContentLoaded", initApp);
