import type { z } from "zod";
import type { post } from "../schema";
import { rich, p, h2, h3, quote, em } from "../rich";
import { cardImg } from "./_media";

const postImg = (slug: string, alt: string, brief?: string) => ({
  ...cardImg(`post.${slug}.main`, alt, brief),
  minWidth: 1600,
});

/** The 4 WordPress posts (Apr–May 2024). Old H3 headings → h2, H4 → h3. */
export const posts: z.input<typeof post>[] = [
  {
    slug: "off-the-streets-back-to-school-transforming-lives-in-nigeria",
    legacyPath:
      "/off-the-streets-back-to-school-transforming-lives-in-nigeria-with-bread-of-hope/",
    title:
      "Off the Streets, Back to School: Transforming Lives in Nigeria with Bread of Hope",
    publishedAt: "2024-05-03",
    categories: ["education"],
    excerpt:
      "Bread of Hope’s Off the Streets, Back to School program has enrolled over 352 Nigerian children in school, with plans to double enrolments next year.",
    mainImage: postImg(
      "off-the-streets-back-to-school-transforming-lives-in-nigeria",
      "Nigerian children in school uniform gathered with Bread of Hope volunteers",
      "Scholarship pupils with the team; landscape.",
    ),
    body: rich(
      p(
        "Over 20 million children in Nigeria are deprived of education, wandering the streets when they should be in classrooms. Recognizing this critical issue, Bread of Hope launched the “Off the Streets, Back to School” program, a beacon of hope for underprivileged children. This initiative has already changed the lives of over 352 children by enrolling them in school, and with ambitious plans for the next school year, the impact is only set to grow.",
      ),
      h2("A Journey from Vulnerability to Opportunity"),
      p(
        "For many Nigerian children, the path to education is obstructed by socioeconomic barriers, leaving them on the fringes of society. Bread of Hope identified this gap and stepped in with a mission: to transform the lives of these children by providing them with the most powerful tool for change—education.",
      ),
      quote(
        "“Education is the key that unlocks the golden door to freedom.” — George Washington Carver",
      ),
      h2("The Milestones Achieved"),
      p(
        "Since its inception, the “Off the Streets, Back to School” program has achieved remarkable success. Enrolling over 352 children in school is no small feat; it symbolizes 352 lives redirected towards a future filled with potential and promise. This achievement is a testament to the dedication and hard work of the Bread of Hope team, local communities, and generous donors who believe in the power of education.",
      ),
      h2("Beyond Enrollment: Comprehensive Support for Sustainable Impact"),
      p(
        "Bread of Hope understands that enrolling children in school is just the first step. The program provides holistic support, including school supplies, uniforms, and our soon to be launched nutritious meals program, ensuring that once these children are in school, they have everything they need to succeed. Additionally, the program includes mentorship and counseling services, addressing the psychological and emotional needs of children who have experienced the hardships of street life.",
      ),
      h2("Ambitions for the Future"),
      p(
        "Buoyed by the success of the program so far, Bread of Hope is not resting on its laurels. The organization has set ambitious goals for the next school year, aiming to double the number of enrollments. This expansion plan is not just about numbers; it’s about scaling the impact, reaching more communities, and transforming more lives.",
      ),
      h2("A Call to Action: Join Us in Making a Difference"),
      p(
        "The success of the “Off the Streets, Back to School” program is a collective achievement, made possible by the support of individuals and partners who share our vision. As we set our sights on even greater goals, we invite you to join us in this transformative journey. Whether through donations, volunteering, or spreading the word, your support can help us turn the tide for Nigeria’s children, giving them the education they deserve and the future they dream of.",
      ),
      h2("Together, We Can"),
      p(
        "The story of the “Off the Streets, Back to School” program is one of hope, resilience, and the transformative power of education. With over 352 children already enrolled and plans to reach even more, Bread of Hope is making a tangible difference in the lives of Nigeria’s youth. But this is just the beginning. Together, we can write the next chapter of this story, one where every child has the opportunity to learn, grow, and thrive. Join us, and be a part of this incredible journey to light up young minds and futures with the gift of education.",
      ),
    ),
    relatedProgrammes: ["off-the-street-back-to-school"],
    seo: {
      title: "Off the Streets, Back to School in Nigeria",
      description:
        "How Bread of Hope’s Off the Streets, Back to School program has enrolled over 352 Nigerian children in school.",
    },
    todos: [
      {
        field: "body",
        note: 'Opens with "Over 20 million children in Nigeria are deprived of education" while the programme page cites UNICEF\'s 10.5 million. Confirm the statistic and source.',
      },
    ],
  },
  {
    slug: "breakfast-and-a-book-summer-with-greene-county-library",
    legacyPath:
      "/breakfast-and-a-book-a-summer-of-learning-and-nourishment-with-greene-county-library/",
    title:
      "Breakfast and a Book: A Summer of Learning and Nourishment with Greene County Library",
    publishedAt: "2024-05-02",
    categories: ["food", "nutrition"],
    excerpt:
      "Bread of Hope and Greene County Library launch Breakfast and a Book: free Saturday breakfasts, stories and reading activities for children all summer.",
    mainImage: postImg(
      "breakfast-and-a-book-summer-with-greene-county-library",
      "Children eating breakfast and reading together at Greene County Library in Fairborn, Ohio",
      "Breakfast and a Book session; food and books both visible.",
    ),
    body: rich(
      p(
        "This summer, Greene County Library and Bread of Hope are thrilled to announce the launch of the “Breakfast and a Book” program, a novel initiative designed to nourish the minds and bodies of our community’s youth. As we welcome the warmer months, this program promises to be a beacon of joy, learning, and well-being for children throughout Greene County.",
      ),
      h2("A Partnership Rooted in Community"),
      p(
        "At the heart of “Breakfast and a Book” lies a partnership between Bread of Hope’s HopeFull app initiative and Greene County Library, two organizations deeply committed to fostering growth, education, and health within the community. This collaboration is a testament to our shared vision of creating a nurturing environment for our younger generation, ensuring they have access to nutritious meals and enriching literary resources throughout the summer break.",
      ),
      quote(
        "“1 in 4 children in Dayton, Ohio are hungry. Summer months are the worst for these children. We are partnering with Greene County Libraries to help bridge the gap.” — Vivian Elebiyo-Okojie",
      ),
      h2("The Program in a Nutshell"),
      p(
        "“Breakfast and a Book” is more than just a summer activity; it’s an experience. Every Saturday morning, children are invited to their local Greene County Library branch to enjoy a healthy, delicious breakfast provided by Bread of Hope. Following their meal, participants will dive into a world of stories, crafts, and educational activities, all designed to stimulate their minds and ignite a passion for reading and learning.",
      ),
      h2("A Summer of Enrichment"),
      p(
        "The “Breakfast and a Book” program goes beyond the basics of reading and nutrition. The Fairborn library branch will host a range of activities, including story time sessions with local authors, interactive workshops, and engaging reading challenges designed to encourage a love for literature and learning. This immersive approach ensures that every child participant not only enjoys their summer but also returns to school in the fall enriched and ready to learn.",
      ),
      h2("Community Engagement and Volunteering"),
      p(
        "“Breakfast and a Book” also opens up opportunities for community members to get involved. Volunteers are the backbone of this program, assisting with meal preparations, reading sessions, and activities. It’s a chance for residents of Greene County to give back, make meaningful connections, and have a direct impact on the lives of young learners.",
      ),
      h2("Join Us This Summer"),
      p(
        "We invite families, volunteers, and all community members to join us in making this summer a memorable one for the children of Greene County. Whether you’re interested in participating, volunteering, or simply want to learn more, visit our website or your local Greene County Library branch.",
      ),
      h2("A Brighter Future Begins This Summer"),
      p(
        "With the launch of “Breakfast and a Book,” we’re not just looking forward to a summer of fun and learning; we’re laying the groundwork for a future where every child has the nourishment and knowledge they need to thrive. This program symbolizes our commitment to the well-being of our community’s youth, ensuring that this summer will be a stepping stone to a lifetime of health, happiness, and learning.",
      ),
      p(
        em(
          "Join us at Greene County Library this summer. Together, let’s turn the page to a brighter future, one breakfast and one book at a time.",
        ),
      ),
    ),
    relatedProgrammes: ["hopefull"],
    seo: {
      title: "Breakfast and a Book with Greene County Library",
      description:
        "Free Saturday breakfasts, stories and reading activities for children at Greene County Library, with Bread of Hope’s HopeFull initiative.",
    },
    todos: [
      {
        field: "publishedAt",
        note: "Blog index shows 2 May 2024, but the sitemap's last-modified date is 27 June 2024. Using 2 May 2024.",
      },
    ],
  },
  {
    slug: "vital-link-between-healthy-meals-education-and-school-retention-in-africa",
    legacyPath:
      "/vital-link-between-healthy-meals-education-and-school-retention-in-af/",
    title:
      "Vital Link Between Healthy Meals, Education, and School Retention in Africa",
    publishedAt: "2024-04-29",
    categories: ["education", "food", "nutrition"],
    excerpt:
      "A hungry child cannot learn. Why school meal programmes are one of the most effective ways to keep African children in school and help them thrive.",
    mainImage: postImg(
      "vital-link-between-healthy-meals-education-and-school-retention-in-africa",
      "Pupils in an African school sharing a meal at their desks",
      "School feeding in action; classroom or schoolyard setting.",
    ),
    body: rich(
      p(
        "In African societies, where culture, community, and tradition play pivotal roles, education emerges as a cornerstone for sustainable development and empowerment. Yet, the journey towards educational equity is fraught with challenges, among which the provision of healthy meals stands out as both a fundamental need and a transformative opportunity. The symbiotic relationship between nutrition and learning is undeniable, and in the African context, it becomes even more critical as a catalyst for change, particularly in enhancing school retention rates.",
      ),
      h2("The Foundation of Learning"),
      p(
        "Education in Africa carries the promise of lifting communities out of poverty, empowering individuals with knowledge, and fostering socio-economic development. However, the path to achieving educational success is often obstructed by a myriad of barriers, with malnutrition being one of the most significant. A hungry child cannot focus, participate, or absorb the lessons taught in class, rendering the educational experience ineffective at best.",
      ),
      quote(
        "“All children should have the basic nutrition they need to learn and grow and to pursue their dreams, because, in the end, nothing is more important than the health and well-being of our children.” — Michelle Obama",
      ),
      h2("The Impact of Nutrition on Education"),
      p(
        "Nutritious meals are not merely a matter of physical health; they are the fuel that powers the brain, enhances cognitive functions, and boosts concentration and memory. In regions plagued by food insecurity, the introduction of school meal programs has shown remarkable outcomes, not only in improving health indicators but also in boosting enrollment, attendance, and academic performance.",
      ),
      h2("Bridging Gaps, Building Futures"),
      p(
        "Recognizing the inextricable link between nutrition and education, numerous initiatives across the African continent have embraced the model of integrating school feeding programs with educational efforts. These programs serve as a magnet, drawing children into classrooms where they are not only fed but also educated. They address immediate nutritional needs while fostering a conducive learning environment, thereby tackling two critical development challenges simultaneously.",
      ),
      h2("Success Stories and Lessons Learned"),
      p(
        "Countries like Kenya, with its Home-Grown School Meals Programs, exemplify the positive ripple effects of combining nutrition with education. These programs not only improve school retention rates but also have broader socio-economic benefits, such as supporting local agriculture and generating employment.",
      ),
      h2("The Way Forward"),
      p(
        "The path to sustainable development in Africa hinges on innovative and holistic approaches to education. Ensuring that every child has access to both a healthy meal and quality education is not just a moral imperative but a strategic investment in the continent’s future. Governments, NGOs, and communities must collaborate to scale up and sustain these integrated programs, adapting them to local contexts and needs.",
      ),
      h2("A Call to Action"),
      p(
        "The story of education and nutrition in Africa is an ongoing narrative of resilience, hope, and potential. As global citizens, the responsibility falls on us to support, advocate, and contribute to initiatives that bridge the gap between healthy meals and education. Whether through policy advocacy, financial support, or volunteerism, every action counts in nurturing the minds and bodies of Africa’s future leaders.",
      ),
      h2("In Conclusion"),
      p(
        "The interplay between healthy meals and education in Africa is a testament to the power of integrated approaches to development challenges. By nourishing the bodies and minds of the continent’s youth, we lay down the stepping stones towards a brighter, more sustainable future. The journey is long, and the challenges are many, but with collective will and concerted efforts, the vision of a well-educated, healthy, and empowered African generation is within reach.",
      ),
    ),
    relatedProgrammes: ["hope-meal-initiative"],
    seo: {
      title: "Healthy meals, education and school retention in Africa",
      description:
        "Why school meal programmes are one of the most effective ways to keep African children in school and help them thrive.",
    },
  },
  {
    slug: "techxcite-igniting-innovation-and-opportunity-for-the-next-generation",
    legacyPath:
      "/techxcite-igniting-innovation-and-opportunity-for-the-next-generation/",
    title:
      "TechXcite: Igniting Innovation and Opportunity for the Next Generation",
    publishedAt: "2024-04-26",
    categories: ["technology"],
    excerpt:
      "Bread of Hope launches TechXcite, bringing hands-on tech workshops in Abuja and Dayton, Ohio to students from underserved communities.",
    mainImage: postImg(
      "techxcite-igniting-innovation-and-opportunity-for-the-next-generation",
      "Students gathered around laptops at a TechXcite tech workshop",
      "TechXcite workshop, Abuja or Dayton.",
    ),
    body: rich(
      p(
        "In a world where technology drives progress and innovation, ensuring equitable access to tech education is more crucial than ever. Recognizing this imperative, Bread of Hope is proud to announce the launch of the TechXcite program, an initiative designed to empower and inspire young minds from underserved communities through technology. With an exciting lineup of events, including two pivotal two-day workshops in Abuja and Dayton, Ohio, TechXcite is set to open new horizons for college and high school students passionate about technology.",
      ),
      h2("A Catalyst for Change: TechXcite Workshops"),
      p(
        "TechXcite’s cornerstone events are the two-day workshops scheduled for July 27th in Abuja, Nigeria, and November in Dayton, Ohio. These workshops are not just events; they are incubators for future innovators, providing a platform where young talents from marginalized backgrounds can dive into the world of technology.",
      ),
      h3("Unleashing Potential in Abuja"),
      p(
        "The Abuja workshop, set against the backdrop of Nigeria’s vibrant capital, will be a melting pot of ideas and inspiration. Participants will engage in hands-on sessions covering a range of topics, from software development and coding to robotics and digital media. The workshop aims to not only impart technical skills but also to foster creativity, critical thinking, and a can-do spirit among the attendees.",
      ),
      h3("Bridging Gaps in Dayton, Ohio"),
      p(
        "Continuing the momentum, the November event in Dayton, Ohio, promises an equally enriching experience. Tailored to resonate with the local context, this workshop will introduce students to cutting-edge technologies and trends in the tech industry, with a special focus on areas like cybersecurity, data science, and artificial intelligence.",
      ),
      h2("Learning from the Best: Expert-Led Sessions"),
      p(
        "A unique feature of the TechXcite program is the opportunity for participants to learn from and interact with experts in the field. These sessions, led by seasoned professionals and thought leaders, will offer insights into the practical applications of technology and the vast career opportunities the tech industry holds. It’s a chance for students to hear firsthand about the journeys, challenges, and triumphs of those who have navigated the tech landscape successfully.",
      ),
      h2("Beyond Workshops: Ongoing Support and Community"),
      p(
        "TechXcite is more than a one-time event; it’s a gateway to ongoing support and engagement. Participants will become part of a growing community of young tech enthusiasts, with access to resources, mentorship opportunities, and networks that can propel their ambitions into careers.",
      ),
      h2("A Call for Partners and Donors"),
      p(
        "To make TechXcite a resounding success, Bread of Hope is actively seeking partners and donors who share our vision of a tech-empowered future for all. Whether it’s through financial support, providing resources, or offering mentorship, your contribution can make a significant difference in the lives of these aspiring tech professionals. Join us in laying the foundations for a future where every young mind has the chance to excel in the tech world, regardless of their background.",
      ),
      h2("Join Us at TechXcite"),
      p(
        "If you’re a college or high school student from an underserved community with a passion for technology, TechXcite is your platform to shine. And if you’re an organization or individual who believes in the transformative power of technology education, we invite you to partner with us. Together, we can ignite the spark of innovation and opportunity for the next generation of tech leaders.",
      ),
      p(
        "Stay tuned for more details on how to participate, support, or attend the TechXcite workshops. Let’s embrace the future together, one code line, one circuit, and one young innovator at a time.",
      ),
    ),
    relatedProgrammes: ["techxcite"],
    seo: {
      title: "TechXcite: igniting innovation for the next generation",
      description:
        "Bread of Hope launches TechXcite, bringing hands-on tech workshops in Abuja and Dayton, Ohio to students from underserved communities.",
    },
    todos: [
      {
        field: "body",
        note: 'Post says two-day workshops on "July 27th" in Abuja; the event listing says 25–27 July 2024 (3 days), and the Dayton event was one day (23 Nov 2024). Leave as historical, or add an editor\'s note?',
      },
    ],
  },
];
