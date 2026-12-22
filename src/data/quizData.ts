export interface QuizQuestion {
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  fact: string;
}

export interface QuizCategory {
  id:
    | "cricket"
    | "history"
    | "food"
    | "pakistan_gk"
    | "movies"
    | "science";
  title: string;
  subtitle: string;
  emoji: string;
  masterTitle: string;
  goodTitle: string;
  questions: QuizQuestion[];
}

export const QUIZ_CATEGORIES: QuizCategory[] = [
  {
    id: "cricket",
    title: "Cricket",
    subtitle: "Pakistan & World Cricket trivia",
    emoji: "🏏",
    masterTitle: "Cricket Master!",
    goodTitle: "Solid Innings!",
    questions: [
      {
        question: "In which year did Pakistan win their first Cricket World Cup?",
        options: ["1987", "1992", "1996", "1999"],
        correctIndex: 1,
        fact: "Imran Khan led Pakistan to glory against England at the MCG in 1992.",
      },
      {
        question: "Who is known as the 'Rawalpindi Express'?",
        options: ["Wasim Akram", "Waqar Younis", "Shoaib Akhtar", "Shaheen Afridi"],
        correctIndex: 2,
        fact: "Shoaib Akhtar famously bowled the fastest recorded ball at 161.3 km/h.",
      },
      {
        question: "Which team won the inaugural ICC T20 World Cup in 2007?",
        options: ["Pakistan", "India", "Australia", "South Africa"],
        correctIndex: 1,
        fact: "India narrowly beat Pakistan by 5 runs in a thrilling Johannesburg final.",
      },
      {
        question: "How many legal deliveries are in one standard over?",
        options: ["4", "5", "6", "8"],
        correctIndex: 2,
        fact: "Six legal balls complete an over; wides and no-balls do not count.",
      },
      {
        question: "In which year did Pakistan lift the ICC Champions Trophy?",
        options: ["2013", "2015", "2017", "2019"],
        correctIndex: 2,
        fact: "Fakhar Zaman's century helped Pakistan beat India in the 2017 final at The Oval.",
      },
      {
        question: "Who was nicknamed the 'Sultan of Swing'?",
        options: ["Wasim Akram", "Glenn McGrath", "Dale Steyn", "Shane Warne"],
        correctIndex: 0,
        fact: "Wasim Akram mastered both conventional and reverse swing bowling.",
      },
      {
        question: "Which cricketer scored the famous 400 not out in Test cricket?",
        options: ["Sachin Tendulkar", "Ricky Ponting", "Brian Lara", "Inzamam-ul-Haq"],
        correctIndex: 2,
        fact: "Brian Lara scored 400* for the West Indies against England in 2004.",
      },
      {
        question: "What does LBW stand for in cricket?",
        options: [
          "Leg Behind Wicket",
          "Leg Before Wicket",
          "Left Ball Wide",
          "Low Bounce Win",
        ],
        correctIndex: 1,
        fact: "LBW is given when the ball strikes the batter's pad in line with the stumps.",
      },
    ],
  },
  {
    id: "history",
    title: "History",
    subtitle: "World & Islamic/Subcontinent history",
    emoji: "🏛️",
    masterTitle: "History Buff!",
    goodTitle: "Well Remembered!",
    questions: [
      {
        question: "Which ancient civilization flourished along the Indus River?",
        options: ["Inca", "Indus Valley", "Aztec", "Norse"],
        correctIndex: 1,
        fact: "Mohenjo-daro and Harappa featured advanced drainage and city grids.",
      },
      {
        question: "Who founded the Mughal Empire in 1526?",
        options: ["Akbar", "Aurangzeb", "Babur", "Shah Jahan"],
        correctIndex: 2,
        fact: "Babur established the Mughal Empire after the First Battle of Panipat.",
      },
      {
        question: "Which Mughal emperor built the Taj Mahal in Agra?",
        options: ["Jahangir", "Shah Jahan", "Humayun", "Akbar"],
        correctIndex: 1,
        fact: "Shah Jahan commissioned it as a white marble mausoleum for Mumtaz Mahal.",
      },
      {
        question: "In which city is the historic Badshahi Mosque located?",
        options: ["Karachi", "Multan", "Lahore", "Peshawar"],
        correctIndex: 2,
        fact: "Built in 1673 by Aurangzeb, it remains one of Lahore's grandest landmarks.",
      },
      {
        question: "The Islamic calendar (Hijri) begins from the migration to which city?",
        options: ["Jerusalem", "Damascus", "Madinah", "Cairo"],
        correctIndex: 2,
        fact: "The Hijrah from Makkah to Madinah in 622 CE marks year 1 AH.",
      },
      {
        question: "Which famed scholar wrote the medical encyclopedia 'The Canon of Medicine'?",
        options: ["Ibn Sina", "Al-Khwarizmi", "Ibn Battuta", "Al-Biruni"],
        correctIndex: 0,
        fact: "Ibn Sina's textbook guided physicians across Europe and Asia for centuries.",
      },
      {
        question: "Which mathematician's name gave rise to the modern word 'algorithm'?",
        options: ["Euclid", "Al-Khwarizmi", "Pythagoras", "Archimedes"],
        correctIndex: 1,
        fact: "Al-Khwarizmi also pioneered systematic algebra in 9th-century Baghdad.",
      },
      {
        question: "In which year was the Lahore Resolution (Pakistan Resolution) passed?",
        options: ["1930", "1940", "1945", "1947"],
        correctIndex: 1,
        fact: "It was passed on 23 March 1940 at Minto Park, now Greater Iqbal Park.",
      },
    ],
  },
  {
    id: "food",
    title: "Desi Food & Spice",
    subtitle: "Biryani, Karahi, spices & food facts",
    emoji: "🍛",
    masterTitle: "Karahi Connoisseur!",
    goodTitle: "Tasty Knowledge!",
    questions: [
      {
        question: "What does the Urdu word 'Zaiqa' mean?",
        options: ["Aroma", "Flavor / Taste", "Hospitality", "Heat"],
        correctIndex: 1,
        fact: "'Zaiqa' translates to rich flavor, taste, or savor.",
      },
      {
        question: "Which spice is known as the 'Queen of Spices'?",
        options: ["Clove", "Cumin", "Green Cardamom", "Nutmeg"],
        correctIndex: 2,
        fact: "Green cardamom shines in both Masala Chai and warm Gulab Jamun syrup.",
      },
      {
        question: "What tenderizes traditional Malai Boti overnight?",
        options: ["Soy sauce", "Raw green papaya", "Cornstarch", "Tomato juice"],
        correctIndex: 1,
        fact: "Natural enzymes in green papaya make chicken melt-in-the-mouth tender.",
      },
      {
        question: "Which Pakistani mango variety is prized for Mango Lassi?",
        options: ["Chaunsa", "Granny Smith", "Honeycrisp", "Gala"],
        correctIndex: 0,
        fact: "Chaunsa mangoes are celebrated for their sweet, silky, fiber-free pulp.",
      },
      {
        question: "Which spice gives biryani rice its vibrant golden tint?",
        options: ["Black cardamom", "Saffron", "Fennel", "Coriander"],
        correctIndex: 1,
        fact: "Steeping saffron threads in warm milk perfumes the entire pot of rice.",
      },
      {
        question: "What gives 'Roghni Naan' its glossy top and rich flavor?",
        options: ["Coconut milk", "Ghee, milk & sesame", "Honey", "Vinegar"],
        correctIndex: 1,
        fact: "Brushing warm ghee and milk with sesame seeds makes Roghni Naan iconic.",
      },
      {
        question: "Which key seasoning gives Mint Margarita its tangy zip?",
        options: ["Black salt & lime", "Brown sugar", "Heavy cream", "Cinnamon"],
        correctIndex: 0,
        fact: "Kala namak (black salt) pairs with fresh lime to brighten crushed mint.",
      },
      {
        question: "Which traditional cooking vessel gives Mutton Handi its name?",
        options: ["Copper wok", "Clay pot / handi", "Iron griddle", "Steel steamer"],
        correctIndex: 1,
        fact: "Clay retains steady heat that gently melds cream and whole spices.",
      },
    ],
  },
  {
    id: "pakistan_gk",
    title: "Pakistan & GK",
    subtitle: "Cities, landmarks, world facts",
    emoji: "🌍",
    masterTitle: "World Explorer!",
    goodTitle: "Sharp Memory!",
    questions: [
      {
        question: "Which city is known as the 'City of Saints' in Pakistan?",
        options: ["Islamabad", "Multan", "Quetta", "Faisalabad"],
        correctIndex: 1,
        fact: "Multan is celebrated for its historic Sufi shrines and blue pottery.",
      },
      {
        question: "What is the highest mountain peak in Pakistan?",
        options: ["Nanga Parbat", "K2", "Rakaposhi", "Tirich Mir"],
        correctIndex: 1,
        fact: "At 8,611 meters, K2 is the second-highest mountain on Earth.",
      },
      {
        question: "Which city is the capital of Pakistan?",
        options: ["Karachi", "Lahore", "Islamabad", "Rawalpindi"],
        correctIndex: 2,
        fact: "Islamabad officially became Pakistan's capital in the 1960s.",
      },
      {
        question: "Which Pakistani city is famous as the 'Manchester of Pakistan'?",
        options: ["Sialkot", "Faisalabad", "Hyderabad", "Gujranwala"],
        correctIndex: 1,
        fact: "Faisalabad is the country's largest textile manufacturing hub.",
      },
      {
        question: "Which is the largest ocean on Earth?",
        options: ["Atlantic", "Indian", "Pacific", "Arctic"],
        correctIndex: 2,
        fact: "The Pacific Ocean covers nearly one-third of Earth's total surface.",
      },
      {
        question: "Which city is world-famous for hand-stitched footballs?",
        options: ["Sialkot", "Bahawalpur", "Sukkur", "Mardan"],
        correctIndex: 0,
        fact: "Sialkot manufactures match balls for major international tournaments.",
      },
      {
        question: "How many continents are there on Earth?",
        options: ["5", "6", "7", "8"],
        correctIndex: 2,
        fact: "Asia is both the largest and most populous of the seven continents.",
      },
      {
        question: "Which famous highway connects Pakistan and China?",
        options: [
          "Grand Trunk Road",
          "Karakoram Highway",
          "Indus Highway",
          "Makran Coastal Highway",
        ],
        correctIndex: 1,
        fact: "The Karakoram Highway crosses the breathtaking Khunjerab Pass.",
      },
    ],
  },
  {
    id: "movies",
    title: "Movies & Entertainment",
    subtitle: "Classic cinema, drama & pop culture",
    emoji: "🎬",
    masterTitle: "Cinema Buff!",
    goodTitle: "Standing Ovation!",
    questions: [
      {
        question: "Who directed the Oscar-winning movie 'Titanic' and 'Avatar'?",
        options: [
          "Steven Spielberg",
          "James Cameron",
          "Christopher Nolan",
          "Ridley Scott",
        ],
        correctIndex: 1,
        fact: "James Cameron holds multiple all-time global box office records.",
      },
      {
        question: "Which classic Pakistani drama starred Rahat Kazmi and Sahira Kazmi?",
        options: ["Dhoop Kinare", "Humsafar", "Zindagi Gulzar Hai", "Tanhaiyan"],
        correctIndex: 0,
        fact: "Written by Haseena Moin, 'Dhoop Kinare' became an enduring classic.",
      },
      {
        question: "Which legendary singer was hailed as the 'Shahenshah-e-Qawwali'?",
        options: [
          "Mehdi Hassan",
          "Nusrat Fateh Ali Khan",
          "Ghulam Ali",
          "Attaullah Khan",
        ],
        correctIndex: 1,
        fact: "Nusrat Fateh Ali Khan introduced qawwali music to audiences worldwide.",
      },
      {
        question: "Which animated movie features Simba, Timon, and Pumbaa?",
        options: ["Aladdin", "The Lion King", "Shrek", "Kung Fu Panda"],
        correctIndex: 1,
        fact: "Released in 1994, 'The Lion King' remains one of cinema's icons.",
      },
      {
        question: "Who played Iron Man in the Marvel Cinematic Universe?",
        options: [
          "Chris Evans",
          "Robert Downey Jr.",
          "Mark Ruffalo",
          "Tom Holland",
        ],
        correctIndex: 1,
        fact: "His 2008 'Iron Man' performance launched the entire Marvel franchise.",
      },
      {
        question: "Which iconic Pakistani drama starred Fawad Khan and Mahira Khan?",
        options: ["Humsafar", "Alpha Bravo Charlie", "Meray Paas Tum Ho", "Parizaad"],
        correctIndex: 0,
        fact: "'Humsafar' became a massive hit both in Pakistan and internationally.",
      },
      {
        question: "In which fictional kingdom does the animated movie 'Frozen' take place?",
        options: ["Narnia", "Arendelle", "Wakanda", "Hogwarts"],
        correctIndex: 1,
        fact: "Arendelle was visually inspired by Norway's fjords and wooden towns.",
      },
      {
        question: "Which actor plays the unforgettable Captain Jack Sparrow?",
        options: ["Orlando Bloom", "Johnny Depp", "Brad Pitt", "Hugh Jackman"],
        correctIndex: 1,
        fact: "Johnny Depp starred across five 'Pirates of the Caribbean' films.",
      },
    ],
  },
  {
    id: "science",
    title: "Science & Space",
    subtitle: "Fun quick facts & tech trivia",
    emoji: "🚀",
    masterTitle: "Space Cadet!",
    goodTitle: "Bright Mind!",
    questions: [
      {
        question: "Which planet in our solar system is called the 'Red Planet'?",
        options: ["Venus", "Mars", "Jupiter", "Mercury"],
        correctIndex: 1,
        fact: "Iron oxide dust across Mars's surface gives it a rusty red color.",
      },
      {
        question: "What gas do green plants absorb to make food via photosynthesis?",
        options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"],
        correctIndex: 2,
        fact: "Plants convert sunlight, water, and CO₂ into glucose and fresh oxygen.",
      },
      {
        question: "What is the largest planet in our solar system?",
        options: ["Saturn", "Jupiter", "Neptune", "Earth"],
        correctIndex: 1,
        fact: "More than 1,300 Earths could fit inside Jupiter's massive volume.",
      },
      {
        question: "What is the chemical symbol for pure water?",
        options: ["O₂", "CO₂", "H₂O", "NaCl"],
        correctIndex: 2,
        fact: "Every water molecule holds two hydrogen atoms bonded to one oxygen atom.",
      },
      {
        question: "What does 'HTTP' stand for on the web?",
        options: [
          "HyperText Transfer Protocol",
          "High Tech Text Process",
          "Hyper Tool Time Path",
          "Host Transfer Type Page",
        ],
        correctIndex: 0,
        fact: "Adding the 'S' in HTTPS encrypts data between your device and the site.",
      },
      {
        question: "Which organ pumps blood through the entire human body?",
        options: ["Lungs", "Brain", "Heart", "Liver"],
        correctIndex: 2,
        fact: "An average resting adult heart beats roughly 100,000 times a day.",
      },
      {
        question: "Roughly how long does sunlight take to reach Earth?",
        options: ["8 seconds", "8 minutes", "8 hours", "1 day"],
        correctIndex: 1,
        fact: "Light travels about 150 million kilometers from the Sun in ~8m 20s.",
      },
      {
        question: "Which scientist formulated the three laws of motion?",
        options: [
          "Albert Einstein",
          "Isaac Newton",
          "Nikola Tesla",
          "Galileo Galilei",
        ],
        correctIndex: 1,
        fact: "Newton published his laws of motion and gravity in 1687.",
      },
    ],
  },
];
