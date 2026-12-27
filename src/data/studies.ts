// Long case studies with pictures. A project without an entry here uses the short version in projects.ts.
// Each part is [title, text, pictures]. Pictures are shown full width, or 2 or 3 side by side,
// and `beside` puts one picture next to the text.

export interface StudyImage {
  src: string;
  small: string | null;
  smallW?: number;
  alt: string;
  w: number;
  h: number;
  caption?: string;
}

export interface StudyPhone {
  src: string;
  caption: string;
  w: number;
  h: number;
}

export type StudyPart = [title: string, text: string, images?: StudyImage[], layout?: 'beside'];

export type StudyCredit = [work: string, source: string, by: string, licence: string, licenceUrl: string];

export interface LongStudy {
  cover: string;
  facts: [name: string, value: string][];
  parts: StudyPart[];
  phones: StudyPhone[];
  band: [background: string, color: string];
  note: string;
  credits?: StudyCredit[];
}

const shot = (path: string, alt: string, h = 1100, w = 1760): StudyImage => ({
  src: `/images/work/${path}.webp`,
  small: w === 1760 ? `/images/work/${path}-900.webp` : null,
  alt,
  w,
  h
});
const phone = (path: string, caption: string): StudyPhone => ({
  src: `/images/work/${path}.webp`,
  caption,
  w: 620,
  h: 1342
});

export const studies: Record<string, LongStudy> = {
  aasan: {
    cover: 'The screen of a cinema hall showing a snow mountain, seen from a seat in the stalls',
    facts: [
      ['Type', 'Self-initiated concept'],
      ['Scope', 'Naming, identity, 3D, website, booking system'],
      ['Built with', 'Blender, three.js, Node'],
      ['Year', '2026']
    ],
    parts: [
      [
        'You choose from inside the room',
        'A seat map is a sheet of small squares, and you find out what you bought when you sit down. In Aasan the hall itself is the map. Red seats are free, grey are taken, gold are yours. Tap a seat and you are in it, looking at the screen.',
        [{ src: '/images/work/aasan/screen-hall.webp', small: '/images/work/aasan/screen-hall-1200.webp', smallW: 1200, alt: 'The empty hall: red seats, a balcony and oak slats cut like a ridge', w: 2400, h: 1350 }]
      ],
      [
        'See what Rs 350 gets you',
        'The front corner costs Rs 150 less than the stalls, and from here you can see why. Each of the 418 seats in the hall has its own true view.',
        [{ src: '/images/work/aasan/screen-corner.webp', small: '/images/work/aasan/screen-corner-800.webp', smallW: 800, alt: 'The screen seen at a steep angle from the front corner seat', w: 1600, h: 900 }]
      ],
      [
        'Cricket, with the valley behind',
        'The second place is a cricket ground at Kirtipur with 17,592 seats. You pick a stand, walk in, then pick the seat. The hills come from open elevation data.',
        [{ src: '/images/work/aasan/screen-day.webp', small: '/images/work/aasan/screen-day-1200.webp', smallW: 1200, alt: 'The cricket ground by day with the valley and the Himalaya behind', w: 2400, h: 1350 }]
      ],
      [
        'Then the lights come on',
        'The final starts at half past three and ends under the floodlights. One button shows any seat both ways.',
        [{ src: '/images/work/aasan/screen-night.webp', small: '/images/work/aasan/screen-night-1200.webp', smallW: 1200, alt: 'The cricket ground at night from above, with the town lit round it', w: 2400, h: 1350 }]
      ],
      [
        'Built to sell seats',
        'Seats are held for ten minutes, and the database refuses to give one seat to two people. The ticket carries the view from your own seat, and its code opens the door once. The demo here takes no money and keeps bookings on your own device. The full version has a server and is written for eSewa and Khalti. That part has been tested against stand-ins, not with real merchant accounts.',
        [{ src: '/images/work/aasan/screen-pay.webp', small: '/images/work/aasan/screen-pay-1080.webp', smallW: 1080, alt: 'Checkout: the view from the chosen seat, the price and a ten-minute countdown', w: 2160, h: 1350 }]
      ]
    ],
    phones: [
      { src: '/images/work/aasan/phone-hall.webp', caption: 'Choose seats', w: 780, h: 1688 },
      { src: '/images/work/aasan/phone-seat.webp', caption: 'Look from the seat', w: 780, h: 1688 },
      { src: '/images/work/aasan/phone-hold.webp', caption: 'Seats held', w: 780, h: 1688 },
      { src: '/images/work/aasan/phone-ticket.webp', caption: 'Ticket', w: 780, h: 1688 }
    ],
    band: ['#000000', '#FFFFFF'],
    note: 'Self-initiated concept by RASH Studio. The films, the hall, the stands and the match are made up, and nothing is for sale. Terrain: Mapzen terrain tiles on AWS, from SRTM and other public data. Some props: Poly Haven (CC0).'
  },

  aangan: {
    cover: 'The Aangan tower at dusk, lit from inside, with dark hills and the Himalaya behind',
    facts: [
      ['Type', 'Self-initiated concept'],
      ['Scope', 'Naming, identity, architecture, 3D, website'],
      ['Built with', 'Blender, WebGL, JavaScript'],
      ['Year', '2026']
    ],
    parts: [
      [
        'City flats lose the courtyard',
        'An aangan is the open courtyard of a Nepali house, where grain dries, children play and the family sits in the sun. We designed a tower that gives every home one, twenty floors up. The website sells the homes, to buy or to rent. It starts with the building itself: drag to walk round it, by day, at dusk or at night.',
        [{ src: '/images/work/aangan/screen-tower.webp', small: '/images/work/aangan/screen-tower-1440.webp', smallW: 1440, alt: 'Website: the tower by day with a panel of all forty homes', w: 2880, h: 1800 }]
      ],
      [
        'Forty homes, forty trees',
        'Each home is named after the Nepali tree that would grow in its courtyard: Champa, Kafal, Lapsi, Laliguras. A name is easier to go back to than a flat number. Point at any floor and the home names itself, with its price.',
        [{ src: '/images/work/aangan/screen-dusk.webp', small: '/images/work/aangan/screen-dusk-1440.webp', smallW: 1440, alt: 'Website: the tower at dusk with one home picked out by name and price', w: 2880, h: 1800 }]
      ],
      [
        'A drone takes you to your floor',
        'Choose a floor and the camera flies in, level with it. The floors above lift off and you look down into both homes, furnished, with the forest far below. A card gives the plan, size, price and which way the rooms face. For homes that can be bought or rented, the site asks how long you will stay and compares the two costs.',
        [{ src: '/images/work/aangan/screen-floor.webp', small: '/images/work/aangan/screen-floor-1440.webp', smallW: 1440, alt: 'Website: one floor open from above beside a card with plan, price and a buy or rent comparison', w: 2880, h: 1800 }]
      ],
      [
        'Walk in and look round',
        'There are eight places to stand, each a full picture all the way round you. Arrows lead from room to room and a small plan shows where you are looking.',
        [{ src: '/images/work/aangan/screen-living.webp', small: '/images/work/aangan/screen-living-1440.webp', smallW: 1440, alt: 'Website: standing in the living room by day', w: 2880, h: 1800 }]
      ],
      [
        'See it when the lamps are on',
        'The same slider that lights the tower lights the rooms. Most people come home after dark, so the evening matters as much as the view.',
        [{ src: '/images/work/aangan/screen-evening.webp', small: '/images/work/aangan/screen-evening-1440.webp', smallW: 1440, alt: 'Website: the bedroom at dusk with its lamps on and the lake outside', w: 2880, h: 1800 }]
      ],
      [
        'The building is invented. The hill is real.',
        'The hills, Phewa Lake and the mountains are shaped from open elevation data for the slope south of the lake in Pokhara. The forest and the town houses are ours, placed on that ground.',
        [{ src: '/images/work/aangan/screen-courtyard.webp', small: '/images/work/aangan/screen-courtyard-1440.webp', smallW: 1440, alt: 'Website: the courtyard with its tree and the mountains beyond', w: 2880, h: 1800 }]
      ]
    ],
    phones: [
      { src: '/images/work/aangan/phone-tower.webp', caption: 'Turn the tower', w: 1170, h: 2532 },
      { src: '/images/work/aangan/phone-home.webp', caption: 'Open a floor', w: 1170, h: 2532 },
      { src: '/images/work/aangan/phone-room.webp', caption: 'Walk in', w: 1170, h: 2532 },
      { src: '/images/work/aangan/phone-visit.webp', caption: 'Plan a visit', w: 1170, h: 2532 }
    ],
    band: ['#1D2A20', '#F4EFE4'],
    note: 'Self-initiated concept by RASH Studio. The building, homes, prices and availability are invented, and nothing is for sale. Elevation data: Terrain Tiles, from SRTM and other public sources. Some furniture, plants and textures are from Poly Haven (CC0).'
  },

  basta: {
    cover: 'A blue canvas school bag on a hook, between the giant letters of the word Basta',
    facts: [['Type', 'Self-initiated concept'], ['What I did', 'Build, order logic, animation, tests'], ['Built with', 'JavaScript, GSAP, Canvas, Blender'], ['Year', '2026']],
    parts: [
      ['It starts with a name', 'Type a child’s name and it appears on the bag’s label straight away. From there one wall changes from late sun to night and back to morning, so you always know how close bedtime is.',
        [shot('basta/bag', 'Basta: a blue school bag labelled Asha, with fields for a name and class')]],
      ['The basket is the product', 'There is no cart page. Things are dragged or tapped into a pencil tin and the total updates as they land. The class list shows what is still needed.',
        [shot('basta/tin', 'Basta: an open red pencil tin with times tables in its lid, above a shelf of stationery')]],
      ['One shop, three orders', 'Class 1 packs crayons and a glue stick, Class 6 gets its first geometry set, and Class 10 needs real ink and an exam clipboard. Each class has its own shelf, books, bill and bag weight. Change your mind and anything the new list doesn’t use goes back to the shop.',
        [{ ...shot('basta/class-1', 'The tin for Class 1, with crayons, a paintbrush and a glue stick', 646, 1100), caption: 'Class 1' }, { ...shot('basta/class-6', 'The tin for Class 6, with a ruler and geometry set', 646, 1100), caption: 'Class 6' }, { ...shot('basta/class-10', 'The tin for Class 10, with ink, a fountain pen and an exam clipboard', 646, 1100), caption: 'Class 10' }]],
      ['3D objects, no 3D engine', 'The objects were modelled and rendered in Blender, then delivered as images. They are measured in centimetres, so a ruler fits the tin and a clipboard has to slide underneath. All the JavaScript comes to 36 KB gzipped.',
        [shot('basta/objects', 'Stationery on purple: clipboard, pencil, ruler, protractor, ink, set square, compass, glue stick, pens, eraser, sharpener and a coin', 857)]],
      ['Small things that feel real', 'The pencil turns through 24 frames on a canvas while the shaving comes off in one piece. Tap an exercise book and brown paper folds over it, with the name, class and subject already on the label.',
        [shot('basta/pencil', 'Basta: a blue pencil turning in a metal sharpener, with a curl of wood shaving'), shot('basta/books', 'Basta: exercise books, some covered in brown paper with handwritten labels')]],
      ['See the gap before you finish', 'Everything is laid out from above next to the bill. Anything missing from the class list shows as a pale shape, and one tap adds it. It does the job of a checkout, but you check with your eyes.',
        [shot('basta/check', 'Basta: the Class 10 order laid out from above on purple, beside a handwritten bill')]],
      ['Playable without a mouse', 'Hold the button and the books drop in while the weight climbs, then ring the bell in the morning. The whole evening, including the drag-and-drop tin, can be finished with a keyboard. With reduced motion on, the long animations are skipped.',
        [shot('basta/pack', 'Basta: a covered book dropping into the open bag at night'), shot('basta/morning', 'Basta: the bag leaving a yellow wall beside the word Bye')]],
      ['Tested from first scene to last', 'Playwright plays through the shop at four screen sizes, looking for overlaps, cut-off text and small buttons. axe-core checks each scene up to packing for accessibility problems and finds none.']
    ],
    phones: [phone('basta/phone-bag', 'Name the bag'), phone('basta/phone-tin', 'Fill the tin'), phone('basta/phone-books', 'Cover the books'), phone('basta/phone-pack', 'Pack it')],
    band: ['#ff9440', '#1c1a3a'],
    note: 'Basta is a concept, not a real shop. Prices are examples, and nothing is ordered or charged.'
  },

  ukalo: {
    cover: 'Trail signs with large height numerals on a striped post, between a contour map and a photograph of Everest',
    facts: [['Type', 'RASH Studio concept'], ['What I did', 'WebGL map, itinerary checks, booking flow'], ['Design', 'Sagar Shah'], ['Built with', 'WebGL, GLSL, JavaScript, Vite'], ['Year', '2026']],
    parts: [
      ['Start with a height', 'Pull the ruler up and colour floods the valleys to that level. When it reaches a trek’s high point, that trek is yours to plan. The page uses no map, UI or animation library, and all its JavaScript is about 20 KB gzipped.',
        [shot('ukalo/ruler', 'Ukalo: a height ruler at 5,364 metres beside a map of the Khumbu valley, coloured lime up to that height')]],
      ['A real map, drawn live', 'The terrain is measured elevation for four regions, not a picture. WebGL draws the contours, shading and colour in real time, so any height can be the waterline. Trails are traced over the terrain between stops, and some stops are placed approximately.',
        [shot('ukalo/map', 'Map of the Langtang valley, lime below 4,980 metres and pale above, with the trail in red')]],
      ['Paced by a rule, not a brochure', 'Every itinerary keeps to the usual altitude advice: at most 500 m higher per night above 3,000 m, with a rest before every 1,000 m gained. The test run fails if an edit breaks either limit.',
        [shot('ukalo/days', 'Ukalo: a day by day itinerary beside a map and a photo of Ama Dablam that follow it')]],
      ['Photos that follow the reader', 'Choosing a trek swaps the opening photograph, and reading down the day-by-day plan swaps it again for that day. Days without a good photo go without one.',
        [shot('ukalo/photo', 'Ukalo: a walker on a boulder facing Annapurna South, with a sign naming the view')]],
      ['Rooms that get simpler as you climb', 'Each night is a small floor plan hung at its own height. Choosing Comfort shows private bathrooms only in villages where trekking guides report them.',
        [shot('ukalo/rooms', 'Ukalo: nine lodge room plans rising from 2,610 to 5,164 metres, the highest three without a private bathroom', 1045)]],
      ['A pass with the climb on it', 'Lodges, guide, porter, hotel nights and gear add up in one place. The result is a trek pass that carries the profile of your own climb. The form refuses past dates, and your choices are still there after a reload.',
        [shot('ukalo/booking', 'Ukalo: the booking form and a trek pass with a red and white striped edge', 1711)], 'beside'],
      ['Paint on a rock', 'Sagar’s identity comes from painted trail marks. The red and white stripe is the ruler’s pointer, the edge of the trek pass and the signpost.',
        [shot('ukalo/signs', 'Concept trail signs with heights in large numerals, and a folded Khumbu trail map')]]
    ],
    phones: [phone('ukalo/phone-hero', 'Choose a height'), phone('ukalo/phone-day', 'Day by day'), phone('ukalo/phone-stay', 'Lodges'), phone('ukalo/phone-book', 'Trek pass')],
    band: ['#d3e35a', '#13296f'],
    note: 'Ukalo is a self-initiated concept. It is not a trekking agency and takes no bookings. Terrain: Mapzen terrain tiles; SRTM and GMTED2010 courtesy of the U.S. Geological Survey. Photos on this page, cropped and toned:',
    credits: [
      ['Everest, Nuptse, Khumbu Glacier', 'https://commons.wikimedia.org/wiki/File:Everest,_Nuptse,_Khumbu_Glacier,_Nepal,_Himalayas.jpg', 'Vyacheslav Argenberg', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0'],
      ['Annapurna Base Camp', 'https://commons.wikimedia.org/wiki/File:Annapurna_Base_Camp,_Ghandruk,_Nepal_(Unsplash).jpg', 'Arto Marttinen', 'CC0', 'https://creativecommons.org/publicdomain/zero/1.0/deed.en'],
      ['Entrance to Tengboche Monastery', 'https://commons.wikimedia.org/wiki/File:Entrance_to_Tengboche_Monastery.jpg', 'Faj2323', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0']
    ]
  },

  manzil: {
    cover: 'A street of stacked enamel lunch carriers in different heights and colours against a pale blue wall',
    facts: [['Type', 'RASH Studio concept'], ['What I did', 'Website, scroll animation, stack builder'], ['Design', 'Sagar Shah'], ['Built with', 'React, GSAP, Motion, Blender'], ['Year', '2026']],
    parts: [
      ['It comes apart as you scroll', 'The one big animation is the thing a tiffin actually does. The strap lifts off, the lid follows, the storeys separate and each part gets its label. GSAP ScrollTrigger ties it to the scroll position, so it runs backwards too.',
        [shot('manzil/unstack', 'Manzil: the carrier separated into labelled parts')]],
      ['One camera, 21 parts', 'The stack builder is not live 3D. Every part was rendered from the same camera, so storeys, lid, strap and grip can slide vertically and still line up in any mix. Add, reorder and paint storeys, and the stack is still there after a reload.',
        [shot('manzil/builder', 'Manzil: the stack builder, with storeys and colours to choose')]],
      ['Modelled before the page was designed', 'The carrier is a 3D model with real dimensions. Each storey is 120 mm across, with a foot that nests 3 mm into the rim below. The height and capacity shown in the builder come from that model.',
        [{ ...shot('manzil/clay', 'The hero scene without colour or materials', 675, 1200), caption: 'Clay: form, light and composition first' }, { ...shot('manzil/final', 'The hero scene with final materials', 675, 1200), caption: 'Final: enamel, steel, paint and terrazzo' }]],
      ['The layout comes from painted stairwells', 'Stairwells across South Asia are often painted in two tones with a thin line between. That line is the grid here. Headings stand on it and text hangs below it, at the same height in the renders and on the page.',
        [shot('manzil/floor', 'Manzil: storey three, a bowl of chana masala on a terrazzo shelf')]],
      ['The box is a building too', 'Manzil means both a storey and a destination, so the carton has windows: four of them, one for each storey, and the colours inside become the packaging.',
        [shot('manzil/pack', 'Carton with four die-cut windows beside a three-storey carrier', 900, 1200)], 'beside'],
      ['Light enough for a phone', 'Every picture is a render made for the project, and all of them together weigh about 1.3 MB. With reduced motion on, nothing pins or slides.',
        [shot('manzil/lunch', 'Manzil: five open dishes seen from above')]],
      ['Checked like a product', 'Playwright tests the builder, the layout at four widths and keyboard use, and axe-core finds no accessibility problems on phone or desktop.']
    ],
    phones: [phone('manzil/phone-hero', 'Opening'), phone('manzil/phone-unstack', 'Comes apart'), phone('manzil/phone-floor', 'One dish to a floor'), phone('manzil/phone-build', 'Build your own')],
    band: ['#1d5a49', '#ffffff'],
    note: 'Manzil is a self-initiated concept by RASH Studio. No client commissioned it, no physical prototype exists, and nothing is for sale.'
  }
};
