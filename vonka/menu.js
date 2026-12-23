// Vonka menu data. Edit names, prices and descriptions here.
// photo:  file number in img/        title: lettering file in titles/ (optional; falls back to a script font)
// milk:   offers the +3 milk alternatives      price: null shows "Price at counter"
const MILK = { label: 'Milk', choices: [['Regular', 0], ['Coconut', 3], ['Oat', 3], ['Almond', 3]] };

const MENU = [
  // layout: how the page is arranged. A list of items beside one photo, as in the printed menu. 'id:Hot' opens that version.
  { id: 'coffee', name: 'Coffee', layout: [
    'espresso', 'dirty-espresso', 'vonka-signature',
    { photo: 7, rows: ['flat-white', 'cappuccino', 'latte:Hot', 'spanish-latte:Hot'] },
    { photo: 8, rows: ['cortado', 'spanish-cortado', 'piccolo'] },
    { photo: 11, rows: ['latte:Iced', 'spanish-latte:Iced'] },
    'americano:Hot', 'americano:Iced', 'hot-chocolate',
  ], items: [
    { id: 'espresso', name: 'Espresso', price: 15, photo: 10, desc: 'A rich, balanced shot with a smooth finish.' },
    { id: 'dirty-espresso', name: 'Dirty Espresso', price: 28, photo: 13, milk: true, desc: 'Creamy milk and cold foam topped with espresso and finished with a dusting of cocoa.' },
    { id: 'vonka-signature', name: 'Vonka Signature', price: 30, photo: 12, milk: true, desc: 'Blend of rich espresso and creamy milk, topped with a smooth vanilla cream foam.' },
    { id: 'flat-white', name: 'Flat White', price: 26, photo: 7, milk: true, desc: 'Strong, smooth, and creamy, made with double espresso and silky steamed milk.' },
    { id: 'cappuccino', name: 'Cappuccino', price: 26, photo: 7, milk: true, desc: 'Rich, airy, and velvety, made with double espresso, silky steamed milk, and a thick layer of creamy foam.' },
    { id: 'cortado', name: 'Cortado', price: 20, photo: 8, milk: true, desc: 'Bold, smooth, and balanced, made with double espresso and a touch of silky steamed milk.' },
    { id: 'spanish-cortado', name: 'Spanish Cortado', price: 20, photo: 8, milk: true, desc: 'Bold, sweet, and velvety, made with double espresso, silky steamed milk, and sweetened condensed milk.' },
    { id: 'piccolo', name: 'Piccolo', price: 20, photo: 8, milk: true, desc: 'Small, smooth, and full of flavor, made with a single espresso and silky steamed milk.' },
    { id: 'spanish-latte', name: 'Spanish Latte', price: 26, milk: true, serve: {
      Hot: { photo: 7, title: 'spanish-latte', desc: 'Sweet, creamy, and indulgent, made with double espresso, silky steamed milk, and sweetened condensed milk.' },
      Iced: { photo: 11, title: 'iced-spanish-latte', desc: 'Double espresso with chilled milk and sweetened condensed milk.' } } },
    { id: 'latte', name: 'Latte', price: 26, milk: true, serve: {
      Hot: { photo: 7, title: 'latte', desc: 'Smooth, creamy, and balanced, made with double espresso and perfectly steamed milk.' },
      Iced: { photo: 11, title: 'iced-latte', desc: 'Double espresso with chilled milk over ice.' } } },
    { id: 'americano', name: 'Americano', price: 22, serve: {
      Hot: { photo: 9, title: 'americano', desc: 'Espresso diluted with water for a clean, bold coffee.' },
      Iced: { photo: 14, title: 'iced-americano', desc: 'Double espresso poured over ice for a smooth, refreshing finish.' } } },
    { id: 'hot-chocolate', name: 'Hot Chocolate', price: 30, photo: 6, desc: 'Rich, creamy hot chocolate made with premium Belgian chocolate.' },
  ] },
  // A category with one photo and many flavors shows as a photo beside a list.
  { id: 'v60', name: 'V60 Flavors', photo: 20, items: ['Ethiopia', 'Colombia', 'Passion Fruit', 'Peach', 'Coconut', 'Vanilla Tobacco', 'Crème Brûlée', 'Cinnamon Roll', 'Strawberry Shortcake', 'French Toast', 'Red Wine', 'Salted Caramel']
    .map(name => ({ id: 'v60-' + name, name, prefix: 'V60', price: 28, photo: 20 })) },
  { id: 'matcha', name: 'Matcha', items: [
    { id: 'classic-matcha', name: 'Classic Matcha', price: 30, photo: 17, milk: true, desc: 'Premium ceremonial matcha with a smooth, earthy finish.' },
    { id: 'vanilla-matcha', name: 'Vanilla Foam Matcha', price: 33, photo: 18, milk: true, desc: 'Ceremonial matcha topped with silky vanilla cold foam.' },
    { id: 'coconut-matcha', name: 'Coconut Water Matcha', price: 35, photo: 19, desc: 'Refreshing coconut water topped with smooth ceremonial matcha foam.' },
  ] },
  { id: 'refreshers', name: 'Refreshers', items: [
    { id: 'acai', name: 'Açaí Smoothie', price: 35, photo: 15, desc: 'A refreshing berry blend packed with natural flavor.', option: { label: 'Extra', choices: [['None', 0], ['Peanut', 3]] } },
    { id: 'hibiscus', name: 'Hibiscus', price: 25, photo: 16, desc: 'A refreshing floral drink with vibrant fruity notes.' },
  ] },
  { id: 'desserts', name: 'Desserts', items: [
    { id: 'strawberry-cup', name: 'Strawberry Chocolate Cup', price: 28, photo: 21, desc: 'Fresh chilled strawberries topped with warm Belgian chocolate.' },
    { id: 'cake-cup', name: 'Chocolate Cake Cup', price: 28, photo: 22, desc: 'Chocolate cake layered with Belgian chocolate and roasted hazelnuts.' },
    { id: 'crispy-cup', name: 'Crispy Cup', price: 25, photo: 23, desc: 'Layers of crispy cereal coated in rich Belgian chocolate.' },
    { id: 'aseeda', name: 'Aseeda', price: 0, from: 32, photo: 24, desc: 'A traditional Emirati dessert with a warm, comforting sweetness.', option: { label: 'Pieces', total: true, choices: [['2 pcs', 32], ['4 pcs', 45], ['6 pcs', 58], ['12 pcs', 110]] } },
    { id: 'rocky-road', name: 'Rocky Road', price: 25, photo: 27, desc: 'Belgian chocolate mixed with marshmallows, biscuits, and Kinder pieces.' },
    { id: 'cookies', name: 'Milk Chocolate Cookies', price: 18, photo: 25, desc: 'Soft, chewy cookies with golden edges and rich, melted chocolate chunks.' },
    { id: 'brownies', name: 'Brownies', price: null, photo: 26, desc: 'Rich, fudgy chocolate brownie with a soft, melt-in-your-mouth center, topped with a touch of sea salt.' },
    { id: 'cinnamon-rolls', name: 'Cinnamon Rolls', price: 26, photo: 28, desc: 'Soft cinnamon rolls topped with a sweet glaze.' },
    { id: 'tiramisu', name: 'Tiramisu', price: 32, photo: 31, desc: 'Classic Italian dessert with espresso-soaked layers and mascarpone cream.' },
    { id: 'crunchy-latte', name: 'Crunchy Latte Cake', price: 32, photo: 29, desc: 'Coffee-infused cake with creamy layers and a crunchy finish.' },
    { id: 'london-cake', name: 'London Cake', price: 32, photo: 30, desc: 'Chocolate cake layered with silky chocolate ganache and rich caramel.' },
    { id: 'raspberry-cheesecake', name: 'Raspberry Cheesecake', price: 32, photo: 32, desc: 'Creamy cheesecake finished with fresh raspberry flavor.' },
  ] },
];

// Pixel widths of the lettering files, so every title is set at its original size.
const TITLES = {"acai": 723, "americano": 546, "aseeda": 386, "brownies": 474, "cake-cup": 957, "cappuccino": 548, "cinnamon-rolls": 838, "classic-matcha": 751, "coconut-matcha": 1104, "coffee": 330, "cookies": 367, "cortado": 441, "crispy-cup": 551, "crunchy-latte": 957, "desserts": 442, "dirty-espresso": 629, "espresso": 413, "flat-white": 486, "hibiscus": 393, "hot-chocolate": 1005, "iced-americano": 811, "iced-latte": 521, "iced-spanish-latte": 928, "latte": 280, "london-cake": 678, "matcha": 443, "piccolo": 389, "raspberry-cheesecake": 1036, "refreshers": 543, "rocky-road": 687, "spanish-cortado": 903, "spanish-latte": 692, "strawberry-cup": 1005, "tiramisu": 447, "v60": 732, "vanilla-matcha": 1059, "vonka-signature": 813};
