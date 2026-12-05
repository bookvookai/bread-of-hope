import type { z } from "zod";
import type { programme } from "../schema";
import { rich, p, quote } from "../rich";
import { cardImg, heroImg } from "./_media";

/** The 9 programmes from /case/* (REBUILD-PLAN §5.2). */
export const programmes: z.input<typeof programme>[] = [
  {
    slug: "hope-tour",
    title: "Hope Tour",
    categories: ["missions"],
    status: "active",
    summary:
      "An annual short-term mission trip that reaches children in underserved and slum communities around the world with supplies, care and moments of joy.",
    heroImage: heroImg(
      "programme.hope-tour.hero",
      "Hope Tour volunteers surrounded by smiling children during a street party in a West African community",
      "Wide shot of a Hope Tour outreach: volunteers and children together, outdoors, energetic.",
    ),
    tickerItems: [
      { word: "Who can serve?", subtitle: "Anyone" },
      { word: "Where we serve?", subtitle: "Globally" },
      { word: "Short-Term Missions", subtitle: "Helps us serve globally" },
      { word: "Who do we serve", subtitle: "Children and youth" },
    ],
    gallery: [
      cardImg(
        "programme.hope-tour.gallery-1",
        "Hope Tour volunteers handing out school supplies to children in Benin Republic",
      ),
      cardImg(
        "programme.hope-tour.gallery-2",
        "Children receiving hygiene kits from the Hope Tour team",
      ),
      cardImg(
        "programme.hope-tour.gallery-3",
        "Hope Tour team members playing with children at a community street party",
      ),
    ],
    impactLine: "Over 6000 children impacted",
    region: "Global",
    problem: rich(
      p(
        "Issues worldwide can’t be solved by one individual or one organization. Serving from afar seems impersonal at times, so with Bread of Hope, we’ve created a short-term missions program to help us connect with the children we serve and bring hope.",
      ),
    ),
    solution: rich(
      p(
        "Hope Tour is an annual short-term mission trip that spans across the globe, organized with the goal of reaching out to children in underserved and slum communities. During these tours, teams distribute essential materials such as hygiene and school supplies and engage in serving the basic needs of these communities.",
      ),
      p(
        "The program is marked by a series of events and activities specifically designed for the children, including spontaneous street parties, all aimed at bringing joy and inspiring hope. Through direct engagement and support, the Hope Tour makes a tangible difference in the lives of children, providing them with not only the necessities but also moments of happiness and encouragement.",
      ),
      p(
        "Participants in our short-term missions often become advocates for the issues faced by the communities we serve. Upon returning home, they can raise awareness, fundraise, and influence policies related to international development and humanitarian aid.",
      ),
    ),
    ctaHeadline:
      "Join us on our next trip, or donate towards the efforts we are making globally.",
    mission:
      "To connect individuals who need something to live for with those who just need something to live.",
    impactStory:
      "We have served over 5000 children across 12 countries and counting.",
    donateBlurb:
      "Give towards our yearly missions trip or join us on a life-changing mission trip to serve children in underserved communities.",
    video: "SwZVirOWQ04",
    externalSite: "https://tour.breadhopelife.org",
    relatedCampaigns: ["hope-tour-2025"],
    order: 1,
    listed: true,
    seo: {
      title: "Hope Tour: short-term mission trips",
      description:
        "Hope Tour is Bread of Hope's annual short-term mission trip, bringing supplies, care and joy to children in underserved communities worldwide.",
    },
    todos: [
      {
        field: "impactLine",
        note: 'Info bar says "Over 6000 children impacted" but the impact story on the same page says "over 5000 children across 12 countries". Confirm one figure.',
      },
      {
        field: "externalSite",
        note: "tour.breadhopelife.org was linked from the Hope Tour 2024 event. Confirm it is still live and should be linked from this page.",
      },
    ],
  },
  {
    slug: "off-the-street-back-to-school",
    title: "Off the Street, Back to School",
    categories: ["education"],
    status: "active",
    summary:
      "Full yearly scholarships, school supplies and exam fees that get out-of-school children in Nigeria back into the classroom and keep them there.",
    heroImage: heroImg(
      "programme.off-the-street-back-to-school.hero",
      "Nigerian pupils in school uniform smiling outside their classroom",
      "Scholarship beneficiaries in uniform at school; group shot, faces visible with consent.",
    ),
    tickerItems: [
      { word: "Education", subtitle: "Feeds the mind" },
      { word: "Back to School", subtitle: "Scholarship program" },
      { word: "No Child Left Behind", subtitle: "We reach out" },
      { word: "Off-the-Street", subtitle: "Education" },
    ],
    gallery: [
      cardImg(
        "programme.off-the-street-back-to-school.gallery-1",
        "Children holding new textbooks and school supplies provided by Bread of Hope",
      ),
      cardImg(
        "programme.off-the-street-back-to-school.gallery-2",
        "A Bread of Hope volunteer with scholarship pupils at their school in Nigeria",
      ),
      cardImg(
        "programme.off-the-street-back-to-school.gallery-3",
        "Pupils seated in a classroom during lessons",
      ),
    ],
    impactLine: "352 children back to school",
    region: "Nigeria",
    problem: rich(
      p(
        "Education in Nigeria faces significant challenges, notably a high number of out-of-school children. According to recent estimates, Nigeria has the largest number of out-of-school children in the world, with figures suggesting around 10.5 million children aged 5 to 14 are not in formal education. This represents about 20% of the total global number of out-of-school children, marking a critical issue for the country.",
      ),
      p(
        "The causes of this educational crisis are complex and deeply rooted. Socioeconomic factors, in particular, cast a long shadow, as many families are unable to bear the financial burden associated with schooling, such as tuition, uniforms, and textbooks. This financial strain is a significant barrier, preventing children from accessing education and perpetuating the cycle of poverty.",
      ),
      p(
        "Further exacerbating the issue is the impact of conflict, particularly in the northeastern regions of Nigeria, where insurgent activities have led to the destruction of educational facilities and made certain areas dangerous for children to attend school. The combination of insecurity, economic barriers, and cultural factors creates a complex challenge that affects millions of Nigerian children, limiting their access to primary education and their potential for future economic empowerment.",
      ),
      quote(
        "In Nigeria, about 10.5 million children are not in school even though primary education is officially free and compulsory. — UNICEF",
      ),
    ),
    solution: rich(
      p(
        "The “Off the Street, Back to School” initiative is a compassionate program focused on ensuring education for children in Africa who are at risk of dropping out or have already left school due to financial constraints. This initiative aims to reintegrate out-of-school children into the educational system by providing full yearly scholarships, covering their school fees, and ensuring their continued learning.",
      ),
      p(
        "We also provide school supplies, textbooks, and other resources to keep the child in school. The program also ensures a child can pay the fees for necessary exams, including JAMB and WAEC. The selection of beneficiaries is based on financial need and academic performance, encompassing students from primary, secondary, and undergraduate levels.",
      ),
      p(
        "Through this targeted support, the initiative strives to break the cycle of poverty and offer these children a pathway to a brighter future, emphasizing the transformative power of education.",
      ),
    ),
    ctaHeadline:
      "Join our community to provide education for children and empower them for life.",
    mission:
      "Education is at the forefront of our mission with Bread of Hope. In feeding the minds of the children we serve, we empower them for life.",
    impactStory:
      "We have several stories of children whose lives have been impacted by our off-the-street program.",
    donateBlurb:
      "Make a monthly or one-time donation to educate a child in Nigeria. Every dollar counts and can get a child off the street and back to school.",
    video: "_aSHirzUn1w",
    relatedCampaigns: ["off-the-street-back-to-school"],
    order: 2,
    listed: true,
    seo: {
      title: "Off the Street, Back to School",
      description:
        "Scholarships, supplies and exam fees that get out-of-school children in Nigeria back into the classroom.",
    },
    todos: [
      {
        field: "impactLine",
        note: '352 here and in the blog post; the About page says 313 and a testimonial says "over 300". Confirm the current count.',
      },
      {
        field: "impactStory",
        note: "The live impact story is generic. Ask for one specific (consented) story of a scholarship child.",
      },
    ],
  },
  {
    slug: "hopefull",
    title: "HopeFull",
    categories: ["food"],
    status: "active",
    summary:
      "A mobile app and programme that connects hungry children and youth in Dayton, Ohio with surplus food, essential resources and nutrition education.",
    heroImage: heroImg(
      "programme.hopefull.hero",
      "Volunteers packing bags of fresh food for children in Dayton, Ohio",
      "HopeFull in Dayton: food distribution or the app in use; HopeFull purple brand colour welcome.",
    ),
    tickerItems: [
      { word: "Partnerships", subtitle: "We create partnerships" },
      { word: "Feeding", subtitle: "Children get access to food" },
      { word: "Programs", subtitle: "We teach nutrition, and healthy eating" },
      { word: "HopeFull App", subtitle: "Bridges the gap" },
    ],
    gallery: [
      cardImg(
        "programme.hopefull.gallery-1",
        "The HopeFull app shown on a smartphone screen",
      ),
      cardImg(
        "programme.hopefull.gallery-2",
        "Children enjoying a healthy breakfast at a Breakfast and a Book session in Fairborn",
      ),
      cardImg(
        "programme.hopefull.gallery-3",
        "Bread of Hope volunteers meeting a local food partner in Dayton",
      ),
    ],
    impactLine: "To serve children in Dayton",
    region: "Ohio",
    problem: rich(
      p(
        "According to the Children’s Hunger Alliance, over 400,000 children across Ohio live in food-insecure households. Children often lack access to good and nutritious food, which is prevalent in food-insecure communities, rural areas, and food deserts. Children with little or no access to food usually go to school hungry, and this is worse on weekends and holidays.",
      ),
    ),
    solution: rich(
      p(
        "HopeFull is a transformative initiative by Bread of Hope, designed to address the critical issue of food insecurity among children and youths in Ohio’s underserved communities and food deserts. Through an innovative mobile app, HopeFull connects vulnerable populations with essential foods and resources, leveraging technology to bridge the gap between surplus food supplies and those in dire need.",
      ),
      p(
        "This initiative not only facilitates the distribution of nutritious meals and food items but also serves as a platform for education on healthy eating and living. By mobilizing a network of volunteers, donors, and partners, HopeFull aims to create a sustainable ecosystem of support, ensuring every child and youth has access to the nourishment they require for a healthy, hopeful future.",
      ),
    ),
    ctaHeadline:
      "Join us in fighting hunger in Ohio by donating, partnering, or volunteering.",
    mission:
      "HopeFull's goal is to bridge the gap between children who are hungry in Dayton with the food they need.",
    impactStory:
      "HopeFull app and program launches in August in Dayton. We are currently creating partnerships across Dayton.",
    donateBlurb:
      "Give towards the development of the app or partner with us to feed children in Dayton.",
    video: "TSBsBAQhg_E",
    relatedCampaigns: ["help-us-build-the-hopefull-app"],
    order: 3,
    listed: true,
    seo: {
      title: "HopeFull: fighting child hunger in Dayton",
      description:
        "HopeFull connects hungry children in Dayton, Ohio with surplus food, resources and nutrition education through an app and local partners.",
    },
    todos: [
      {
        field: "impactStory",
        note: '"Launches in August" has no year and is stale. Has the app launched? Update the status and story.',
      },
      { field: "status", note: "Confirm HopeFull is still active." },
      {
        field: "relatedCampaigns",
        note: "The Breakfast and a Book blog post describes it as part of the HopeFull initiative. Should the Breakfast and a Book campaign be linked to HopeFull? Left unlinked for now.",
      },
    ],
  },
  {
    slug: "techxcite",
    title: "TechXcite",
    categories: ["skills"],
    status: "active",
    summary:
      "Tech events, workshops, classes, scholarships and laptops that help children and young people from underserved communities in Africa and the USA thrive in a digital world.",
    heroImage: heroImg(
      "programme.techxcite.hero",
      "Students working on laptops at a TechXcite workshop in Abuja",
      "TechXcite workshop with students and facilitators; laptops and engagement visible.",
    ),
    tickerItems: [
      { word: "Laptop of Hope", subtitle: "Gives access" },
      { word: "Tech Education", subtitle: "Bridges the gap" },
      { word: "Technology", subtitle: "Brings possibilities" },
      { word: "Digital Literacy", subtitle: "Helps with career growth" },
    ],
    gallery: [
      cardImg(
        "programme.techxcite.gallery-1",
        "A student receiving a donated laptop through the Laptop of Hope initiative",
      ),
      cardImg(
        "programme.techxcite.gallery-2",
        "A facilitator leading a hands-on coding session at TechXcite",
      ),
      cardImg(
        "programme.techxcite.gallery-3",
        "Group photo of TechXcite participants and volunteers",
      ),
    ],
    impactLine: "Over 200 students",
    region: "Africa & USA",
    problem: rich(
      p(
        "The digital divide means that children from low-income or rural areas often fall behind their peers in more affluent regions regarding digital literacy. Without basic tech skills, these children may be unable to compete in a job market increasingly dominated by technology-driven roles.",
      ),
      p(
        "Moreover, schools in underserved communities frequently lack the resources to effectively integrate technology into the curriculum. This includes hardware and software and adequately trained teachers who can guide students in technology use and digital problem-solving.",
      ),
      p(
        "Addressing this gap requires targeted investments in infrastructure, teacher training, and accessible educational programs that can bring tech education to every child, regardless of their socio-economic status. This approach is essential to prepare all children for the future workforce and to close the inequality gap in educational and economic opportunities.",
      ),
    ),
    solution: rich(
      p(
        "TechXcite is an impactful initiative by Bread of Hope to nurture a passion for technology in young individuals from underserved communities. This program is meticulously crafted to spark curiosity, inspire innovation, and instill a deep-seated love for technology. Through a series of dynamic and interactive tech programs and events, TechXcite endeavors to empower the tech leaders of tomorrow.",
      ),
      p(
        "The initiative is inclusive, welcoming children ages 6 to 18 and young college students curious about technology. Its comprehensive approach includes hosting tech events, workshops, and classes and providing scholarships and laptops to support and facilitate access to technology. Currently, TechXcite operates in select African countries and the USA, making significant strides towards bridging the digital divide and fostering technological advancement among the youth in these regions.",
      ),
    ),
    ctaHeadline:
      "Join us in reaching more children to access technology education and tech hardware.",
    mission:
      "The mission is to bridge the digital divide by ensuring all children in underserved communities have equal access to technology and the skills to thrive in a digital world.",
    impactStory:
      "Last year, through our TechXcite program, we impacted over 200 young college students with tech education and donated 12 laptops to students who needed them most.",
    donateBlurb:
      "Support our TechXcite program by donating a laptop or used desktop. Your donation can provide modern digital resources that empower students to succeed academically, professionally, and socially in the digital age.",
    video: "CiWeqv-tKpg",
    relatedCampaigns: [],
    order: 4,
    listed: true,
    seo: {
      title: "TechXcite: tech education for underserved youth",
      description:
        "TechXcite brings tech workshops, scholarships and laptops to children and young people in underserved communities in Africa and the USA.",
    },
    todos: [
      {
        field: "impactStory",
        note: '"Last year" is relative (written in 2024). Confirm the year and whether the 200 students / 12 laptops figures have grown.',
      },
      {
        field: "problem",
        note: 'Live copy read "With basic tech skills, these children may be able to compete"; corrected to "Without … unable to" as the sentence clearly intends. Please confirm.',
      },
    ],
  },
  {
    slug: "children-of-the-slum",
    title: "Children of the Slum",
    categories: ["recreation"],
    status: "active",
    summary:
      "Documentaries, YouTube series and arts programmes that amplify the voices of children in slums, IDP camps and on the streets, and support the small organisations serving them.",
    heroImage: heroImg(
      "programme.children-of-the-slum.hero",
      "Children from Makoko, Lagos, gathered on a waterfront walkway",
      "Makoko or similar community; dignified, not pitying. Consent required for identifiable children.",
    ),
    tickerItems: [
      { word: "Educating", subtitle: "The community" },
      { word: "Inspiring", subtitle: "Change" },
      { word: "Storytelling", subtitle: "Telling their stories" },
      { word: "Empowering", subtitle: "The children" },
    ],
    gallery: [
      cardImg(
        "programme.children-of-the-slum.gallery-1",
        "Children from Makoko on a Children of the Slum movie day outing",
      ),
      cardImg(
        "programme.children-of-the-slum.gallery-2",
        "A child taking part in a dance or music workshop",
      ),
      cardImg(
        "programme.children-of-the-slum.gallery-3",
        "Film crew interviewing a young person for a Children of the Slum documentary",
      ),
    ],
    impactLine: "Over 200 children served",
    region: "Global",
    problem: rich(
      p(
        "Millions of children in global slum communities face severe challenges, including overcrowded and unsafe living conditions, poor access to clean water and sanitation, and limited healthcare. Education is often compromised, with many children unable to attend quality schools or forced into labor. These environments can lead to social exclusion and psychological difficulties. Addressing these issues requires comprehensive solutions that improve living standards, health access, and educational opportunities in these communities.",
      ),
    ),
    solution: rich(
      p(
        "The “Children of the Slum” initiative by Bread of Hope focuses on amplifying the voices of children in slums, IDP camps, and streets. It uses media like documentaries and YouTube series to highlight their stories and educate the global community about these children’s challenges.",
      ),
      p(
        "The initiative also includes art, dance, music, writing, and acting programs to develop and empower the children’s talents. By immersing the public in the lives of slum dwellers, “Children of the Slum” aims to inspire change and foster a deeper understanding and empathy towards these communities. We also provide support to small organizations working within those communities.",
      ),
    ),
    ctaHeadline:
      "Join our on-ground teams and experience firsthand the joy of making a difference.",
    mission:
      "We are dedicated to transforming the lives of children living in slum communities around the world. Our mission is to educate, empower, and inspire change.",
    impactStory:
      "Last year, we took 200 children living in the slums of Makoko, Lagos, to the movies, to get pizza and ice cream, and to the park for the first time.",
    donateBlurb:
      "Whether you can offer educational skills, medical knowledge, financial donation, or just your time and compassion, your contribution is invaluable.",
    video: "i5isNvkLUMA",
    externalSite: "https://childrenoftheslum.com",
    relatedCampaigns: [],
    order: 5,
    listed: true,
    seo: {
      title: "Children of the Slum",
      description:
        "Storytelling and arts programmes that amplify the voices of children in slums, IDP camps and on the streets.",
    },
    todos: [
      {
        field: "impactStory",
        note: '"Last year" is relative (written in 2024). Confirm the year of the Makoko movie day.',
      },
      {
        field: "externalSite",
        note: "Confirm childrenoftheslum.com is live and owned by Bread of Hope.",
      },
    ],
  },
  {
    slug: "innovatex",
    title: "InnovateX",
    categories: ["entrepreneurship", "skills"],
    status: "active",
    summary:
      "An innovation and entrepreneurship programme that connects young people with visionaries, insights and tools to turn their ideas into reality.",
    heroImage: heroImg(
      "programme.innovatex.hero",
      "Young people presenting ideas at an InnovateX session",
      "InnovateX event (June 2024): participants pitching or collaborating.",
    ),
    tickerItems: [],
    gallery: [],
    impactLine: "",
    region: "",
    problem: rich(),
    solution: rich(
      p(
        "Ignite your ideas, fuel your dreams! InnovateX connects participants with visionaries so they can gain the insights and tools to transform their ideas into reality.",
      ),
    ),
    ctaHeadline: "Ignite your ideas, fuel your dreams!",
    mission:
      "Connect with visionaries and gain insights and tools to transform your ideas into reality.",
    impactStory: "",
    donateBlurb: "",
    relatedCampaigns: [],
    order: 6,
    listed: true,
    todos: [
      {
        field: "*",
        note: "The live InnovateX programme page is empty. Copy here is taken from the InnovateX event (15 June 2024). Please supply problem, solution, impact line, region, mission, impact story, donate text, photos and any video.",
      },
      {
        field: "status",
        note: 'Is InnovateX still running? If not, set status to "past" or hide it.',
      },
    ],
  },
  {
    slug: "hope-meal-initiative",
    title: "Hope Meal Initiative",
    categories: ["food", "school"],
    status: "active",
    summary:
      "Daily breakfasts for children in adopted schools, made with bread from local bakeries and prepared with schools and parents, so children can learn on a full stomach.",
    heroImage: heroImg(
      "programme.hope-meal-initiative.hero",
      "Schoolchildren in Nigeria eating a breakfast of bread provided by the Hope Meal Initiative",
      "Children eating breakfast at an adopted school; bread and meal clearly visible.",
    ),
    tickerItems: [
      { word: "Hope Meal", subtitle: "Fills little bellies" },
      { word: "Food", subtitle: "Keeps children in school" },
      { word: "Nutrition", subtitle: "Helps children grow" },
      { word: "Hope Meal", subtitle: "Brings hope" },
    ],
    gallery: [
      cardImg(
        "programme.hope-meal-initiative.gallery-1",
        "Loaves of bread from a local bakery ready for delivery to a partner school",
      ),
      cardImg(
        "programme.hope-meal-initiative.gallery-2",
        "Parents and teachers preparing breakfast for pupils",
      ),
      cardImg(
        "programme.hope-meal-initiative.gallery-3",
        "Children lining up for breakfast at school",
      ),
    ],
    impactLine: "Over 5000 meals served",
    region: "Global",
    problem: rich(
      p(
        "Hunger significantly impacts millions of children globally, affecting their education and overall quality of life. Malnutrition impairs cognitive development and concentration, leading to lower school attendance, higher dropout rates, and reduced academic achievements. Physically, it can cause stunted growth and weakened immunity, while psychologically, it may lead to despair and hopelessness.",
      ),
      p(
        "The issue is most prevalent in regions affected by poverty, conflict, or crises, though it also exists in wealthier nations due to economic disparities. Addressing this requires a comprehensive approach that improves food security and access to education and strengthens social safety nets. Through international cooperation and effective policy-making, it’s possible to enhance educational outcomes and children’s quality of life worldwide.",
      ),
    ),
    solution: rich(
      p(
        "The “Hope Meal Initiative” is a vital program aligned with the mission of offering education and nutrition to children in underserved communities. This initiative focuses on providing daily breakfasts to children, ensuring they receive the food to start their day right. Currently, in its pilot phase in selected African countries, the program operates by adopting schools and feeding hundreds of children daily.",
      ),
      p(
        "Collaboration is critical to the success of the Hope Meal Initiative; it partners with local bakeries for bread supply and works directly with schools and parents, providing them with the necessary ingredients to prepare meals. This approach ensures children have access to nutritious meals, supports local businesses, and fosters a community-centric approach to addressing child hunger and education.",
      ),
    ),
    ctaHeadline:
      "Join our community to provide meals to children in need, either by adopting a school or feeding one or more children on a monthly basis.",
    mission:
      "The mission of ending hunger is to ensure universal access to sufficient, safe, and nutritious food for all children, enhancing health and promoting sustainable development.",
    impactStory:
      "Over the years, we have provided food to children around the world through our Hope Tours and other events. Thousands of children have been impacted in the past two years.",
    donateBlurb:
      "Support our feeding program in select Nigerian schools to help feed more children.",
    video: "bSu2Qp7iZ6g",
    relatedCampaigns: ["feed-a-child"],
    order: 7,
    listed: false,
    seo: {
      title: "Hope Meal Initiative",
      description:
        "Daily breakfasts for children in adopted schools, made with bread from local bakeries, so children can learn on a full stomach.",
    },
    todos: [
      {
        field: "listed",
        note: "Hidden from the programme grid on the live site. Should it be listed?",
      },
      {
        field: "impactLine",
        note: '"Over 5000 meals served" here vs 4,875 meals on the About page. Confirm.',
      },
    ],
  },
  {
    slug: "hope-for-learning",
    title: "Hope for Learning",
    categories: ["education"],
    status: "active",
    summary:
      "Schools, a book-distribution reading programme and Turtle Tutoring in STEAM subjects, plus arts, skills and entrepreneurship for children in underserved communities.",
    heroImage: heroImg(
      "programme.hope-for-learning.hero",
      "A college-student tutor helping a child with maths during a Turtle Tutoring session",
      "Turtle Tutoring: tutor and child working together over books or a whiteboard.",
    ),
    tickerItems: [
      { word: "Turtle", subtitle: "Tutoring children to thrive" },
      { word: "Holistic Approach", subtitle: "To learning" },
      {
        word: "Tutoring and Skills",
        subtitle: "Building children for the future",
      },
      { word: "Education Everywhere", subtitle: "For every child" },
    ],
    gallery: [
      cardImg(
        "programme.hope-for-learning.gallery-1",
        "Children choosing books donated through the Hope for Learning reading programme",
      ),
      cardImg(
        "programme.hope-for-learning.gallery-2",
        "Pupils taking part in an after-school arts and music session",
      ),
      cardImg(
        "programme.hope-for-learning.gallery-3",
        "A small group of children studying with a Turtle Tutor",
      ),
    ],
    impactLine: "Education everywhere for anyone",
    region: "Nigeria",
    problem: rich(
      p(
        "Children in underserved communities often face significant barriers to quality education, including limited access to schools, scarcity of educational resources, and lack of specialized tutoring. This results in lower academic achievements, reduced opportunities for personal development, and hindered economic mobility, perpetuating a cycle of poverty and limiting community advancement.",
      ),
    ),
    solution: rich(
      p(
        "The Hope for Learning initiative is a comprehensive educational program aimed at supporting children in underserved communities. It encompasses setting up schools, a reading program that distributes books from various sources, and the “Turtle Tutoring” program focused on STEAM subjects, utilizing college students as tutors for subjects like math, science, and reading, along with exam prep.",
      ),
      p(
        "Additionally, the program includes talent development in arts and music, skills development for after-school activities, and a business creation component to teach innovation and entrepreneurship. This multifaceted approach not only enhances academic skills but also fosters personal growth and economic self-sufficiency.",
      ),
      p(
        "The program is a holistic educational initiative that not only addresses the academic needs of children in underserved areas but also fosters personal growth, creativity, and economic empowerment.",
      ),
    ),
    ctaHeadline:
      "Join our community to provide education for children and empower them for life.",
    mission:
      "The Hope for Learning initiative boosts academic skills, promotes personal growth and economic self-sufficiency, building brighter futures in the communities we serve.",
    impactStory:
      "Maria, a 12-year-old in a rural community, discovered her passion for science with the help of dedicated tutors from the Turtle Tutoring program and access to essential resources.",
    donateBlurb:
      "Give towards the cause or become a Turtle Tutor in your community.",
    video: "HnR6nYM8gUo",
    relatedCampaigns: [],
    order: 8,
    listed: false,
    seo: {
      title: "Hope for Learning and Turtle Tutoring",
      description:
        "Schools, reading programmes and Turtle Tutoring in STEAM subjects for children in underserved communities in Nigeria.",
    },
    todos: [
      {
        field: "listed",
        note: "Hidden from the programme grid on the live site. Should it be listed?",
      },
      {
        field: "impactStory",
        note: 'Is "Maria" a real (consented) beneficiary or an illustrative example? Replace with a real story if illustrative.',
      },
      {
        field: "impactLine",
        note: '"Education everywhere for anyone" is a slogan, not an impact figure. Supply a number if available.',
      },
    ],
  },
  {
    slug: "hope-medical-intervention",
    title: "Hope Medical Intervention",
    categories: ["healthcare"],
    status: "active",
    summary:
      "Medical missions, health education and the Hope Mobile Children’s Clinic, bringing immediate and preventative care to children in rural and underserved communities in Nigeria.",
    heroImage: heroImg(
      "programme.hope-medical-intervention.hero",
      "Volunteer doctors treating children at a Bread of Hope medical mission in Kogi State, Nigeria",
      "Medical mission in action: clinicians with children and families; consent required.",
    ),
    tickerItems: [
      {
        word: "Hope Children's Clinic",
        subtitle: "In underserved communities",
      },
      {
        word: "Medical Intervention",
        subtitle: "Mental and trauma intervention",
      },
      { word: "Preventable Care", subtitle: "Well child checkups" },
      { word: "Medical Missions", subtitle: "Serves in rural communities" },
    ],
    gallery: [
      cardImg(
        "programme.hope-medical-intervention.gallery-1",
        "The refurbished community hospital in Kogi State, Nigeria",
      ),
      cardImg(
        "programme.hope-medical-intervention.gallery-2",
        "A child receiving a well-child check-up at the Hope Mobile Children’s Clinic",
      ),
      cardImg(
        "programme.hope-medical-intervention.gallery-3",
        "Health educator speaking with young people about hygiene",
      ),
    ],
    impactLine: "Medical mission that impacted over 600",
    region: "Nigeria",
    problem: rich(
      p(
        "The lack of sufficient healthcare in many African communities is a significant issue, particularly affecting children and young people. In rural areas, the problem is exacerbated by the absence of accessible health facilities.",
      ),
    ),
    solution: rich(
      p(
        "Our Hope Medical Intervention has two arms. The first is a community-centric initiative that directly brings essential healthcare services to rural and underserved areas, treating immediate health concerns while providing preventative measures and education. Key focus areas include health education, emphasizing sexual health, adolescent pregnancy, and hygiene.",
      ),
      p(
        "Our Hope Mobile Children’s Clinic ensures swift and accessible medical care, focusing only on children 0–18.",
      ),
    ),
    ctaHeadline:
      "Join us in providing healthcare to children in underserved communities.",
    mission:
      "Our mission is twofold: to provide immediate and preventative medical services directly to those in need and to educate individuals on crucial health issues.",
    impactStory:
      "In December, we provided critical care to over 600 individuals and refurbished a community hospital in Kogi State, Nigeria.",
    donateBlurb:
      "Give towards our efforts to provide immediate healthcare to children in Nigeria.",
    video: "lsy8189yRag",
    relatedCampaigns: [],
    order: 9,
    listed: false,
    seo: {
      title: "Hope Medical Intervention",
      description:
        "Medical missions and the Hope Mobile Children’s Clinic bring care to children in rural and underserved communities in Nigeria.",
    },
    todos: [
      {
        field: "listed",
        note: "Hidden from the programme grid on the live site. Should it be listed?",
      },
      {
        field: "impactStory",
        note: '"In December" has no year. Confirm the year of the Kogi State medical mission.',
      },
      {
        field: "video",
        note: "Live link started the video at 1:55 (t=115s). Confirm whether a start time is wanted (schema stores the id only).",
      },
    ],
  },
];
