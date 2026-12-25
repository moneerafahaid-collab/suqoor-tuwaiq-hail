const header = document.querySelector(".site-header");
const year = document.querySelector("#year");
const members = document.querySelectorAll(".member-list li");
const LANG_KEY = "suqoor-lang";

const I18N = {
  ar: {
    dir: "rtl",
    title: "صقور طويق | فريق صقور طويق حائل — Tuwaiq Falcons",
    description: "فريق صقور طويق (Tuwaiq Falcons) من حائل — فريق تقني نسائي سعودي يقدّم خدمات تطوير المواقع والأنظمة والأردوينو وتحليل البيانات ومؤشرات الأداء.",
    lang_code: "EN",
    lang_label: "Switch to English",
    menu: "القائمة",
    brand: "صقور طويق",
    nav_services: "خدماتنا",
    cta_request: "اطلب خدمة",
    cta_services: "تصفح خدماتنا",
    why1_title: "فريق نسائي بالكامل",
    why1_desc: "مهندسات ومبدعات من حائل، نعمل كفريق واحد من الفكرة حتى التسليم.",
    why2_title: "سعوديات ١٠٠٪",
    why2_desc: "كفاءات وطنية تفهم احتياجات الجهات والسوق المحلي.",
    why3_title: "خبرة تتجاوز ٩ سنوات",
    why3_desc: "خبرة مجتمعة في البرمجة والبيانات والأنظمة المدمجة والإعلام.",
    why4_title: "تعاونات مع جهات",
    why4_desc: "عملنا مع أمانة منطقة حائل وإمارة منطقة حائل وجهات أخرى.",
    why5_title: "حاصلات على جوائز",
    why5_desc: "المركز الأول في جادةثون حائل، والثاني في هاكاثون طيف لينك.",
    services_title: "خدماتنا",
    services_lead: "حلول تقنية متكاملة للجهات والشركات ورواد الأعمال، من الفكرة إلى التشغيل.",
    svc_request: "اطلب الخدمة",
    grp_build: "البناء الرقمي",
    grp_devices: "الأجهزة الذكية",
    grp_data: "البيانات والاستراتيجية",
    grp_ai: "الذكاء الاصطناعي والمحتوى",
    ach_group_awards: "جوائز ومسابقات",
    ach_group_gov: "مشاريع حكومية",
    custom_title: "عندك فكرة مختلفة؟",
    custom_text: "نصمّم لك حلاً تقنياً حسب احتياجك. تواصل معنا ونرتّب لك جلسة استشارية.",
    custom_cta: "اطلب استشارة",
    custom_linkedin: "راسلنا على لينكدإن",
    sp_title: "شركاء نجاحنا",
    sp_lead: "جهات وثقت بنا وعملنا معها جنبًا إلى جنب.",
    sp_taiflink: "مركز طيف لينك",
    sp_oqol: "عقول للتنمية المهنية",
    sp_multiskills: "متعددي المهارات للتنمية الذاتية",
    sp_nashat: "نشاط للرياضة المجتمعية",
    sp_waleed: "وليد العتيبي للعقارات",
    place_1: "المركز الأول",
    place_2: "المركز الثاني",
    place_6: "المركز السادس",
    place_stage2: "التأهل للمرحلة الثانية",
    place_hackathon: "هاكاثون هيلثون",
    channels_title: "قنوات الفريق",
    channel_tiktok: "تيك توك",
    channel_x: "حسابنا على X",
    channel_instagram: "انستقرام",
    doc_qr_alt: "رمز QR للتحقق من وثيقة العمل الحر",
    doc_label: "وثيقة العمل الحر",
    doc_note: "نعمل بوثيقة عمل حر رسمية، امسح الرمز للتحقق.",
    privacy_link: "سياسة الخصوصية",
    terms_link: "شروط الاستخدام",
    member_login: "دخول الأعضاء",
    legal_label: "روابط الموقع",
    svc1_title: "تطوير المواقع والمنصات",
    svc1_desc: "مواقع تعريفية ومنصات متعددة المستخدمين تعمل بسلاسة على كل الأجهزة.",
    svc2_title: "تصميم الواجهات UI/UX",
    svc2_desc: "واجهات واضحة وتجربة استخدام مدروسة للمواقع والتطبيقات.",
    svc3_title: "أنظمة إدارية مخصصة",
    svc3_desc: "أنظمة لإدارة العمليات والموظفين والطلبات والصلاحيات.",
    svc4_title: "الأردوينو وإنترنت الأشياء",
    svc4_desc: "نماذج أولية وأجهزة ذكية بالأردوينو والحساسات، وربطها بالتطبيقات.",
    svc5_title: "الدرون والأنظمة الذكية",
    svc5_desc: "دمج الدرون مع الحساسات والبرمجيات لجمع البيانات ومراقبة المواقع.",
    svc6_title: "تحليل البيانات ولوحات المؤشرات",
    svc6_desc: "لوحات تفاعلية تحوّل بياناتك إلى قرارات واضحة.",
    svc7_title: "مؤشرات الأداء KPIs والاستراتيجيات",
    svc7_desc: "بناء مؤشرات أداء قابلة للقياس وخطط مرتبطة بأهداف الجهة.",
    svc8_title: "الوكلاء الأذكياء AI Agents",
    svc8_desc: "مساعدات ذكية تخدم عملاءك وتجيب عن أسئلتهم على مدار الساعة.",
    svc9_title: "الأمن والحماية الكمومية",
    svc9_desc: "نشر الوعي بمخاطر الاختراق الكمومي المستقبلي وأهمية الاستعداد لها لحماية البيانات والمعاملات.",
    svc9_note: "محتوى توعوي، وليس خدمة مقدّمة",
    svc10_title: "ضمان جودة البرمجيات",
    svc10_desc: "اختبار الأنظمة ومراجعتها قبل الإطلاق لضمان الأداء والاستقرار.",
    svc11_title: "التحول الرقمي والتقارير",
    svc11_desc: "تقييم الوضع الحالي وإعداد تقارير وخطط عملية للتحول الرقمي.",
    svc12_title: "المحتوى والإعلام الرقمي",
    svc12_desc: "صناعة المحتوى وإدارة الحسابات والتغطية الإعلامية للمشاريع التقنية.",
    nav_label: "القائمة الرئيسية",
    nav_about: "من نحن",
    nav_achievements: "إنجازاتنا",
    nav_members: "الأعضاء",
    nav_news: "آخر أخبارنا",
    news_title: "آخر أخبارنا",
    news_lead: "مختارات من آخر ما نشرناه على X ولينكدإن.",
    news_x: "X",
    news_linkedin: "لينكدإن",
    news_x_fallback: "تعذّر عرض التغريدة هنا. افتحوها مباشرة على حسابنا.",
    news_x_post: "اقرأ التغريدة",
    news_prev: "المنشور السابق",
    news_next: "المنشور التالي",
    news_track: "آخر منشوراتنا",
    news_x_title: "تغريدة لصقور طويق على X",
    news_x_cta: "افتح حسابنا على X",
    news_li_fallback: "اطّلعوا على آخر منشوراتنا وأخبار مشاريعنا في صفحة الفريق.",
    news_li_cta: "افتح صفحتنا على لينكدإن",
    news_li_title: "منشور لصقور طويق على لينكدإن",
    news_li_open: "اقرأ المنشور",
    nav_contact: "تواصل معنا",
    tiktok: "تيك توك صقور طويق",
    x_company: "صقور طويق على X",
    instagram_company: "صقور طويق على انستقرام",
    linkedin_company: "لينكدإن صقور طويق",
    partnership_email: "إيميل الشراكة",
    partnership_linkedin: "لينكدإن الفريق",
    partnerships_title: "شراكات تصنع الأثر",
    partnerships_lead:
      "يفتح فريق صقور طويق حائل النسائي أبوابه للشراكات والتعاونات المثمرة مع الجهات والمؤسسات والمبادرات، إيمانًا منا بأن الابتكار يبدأ بتكامل الأفكار، وأن العمل المشترك يصنع فرصًا أكبر وأثرًا أبقى. نرحّب بكل شراكة تجمعنا على الطموح، وتحوّل الأفكار إلى إنجازات.",
    hero_label: "مقدمة الفريق",
    logo_alt: "شعار فريق صقور طويق حائل — Tuwaiq Falcons",
    hero_title: "نحلق فوق القمم",
    hero_lede:
      "في فريق صقور طويق نؤمن بأن الشغف لا حدود له، ونستلهم طموحنا من وطنٍ لا يرضى إلا بالقمة. نبتكر اليوم لنبني حلول الغد، ونحيط أنفسنا بالطاقات الواعدة لنصنع أثرًا حقيقيًا يلامس عنان السماء.",
    about_lead:
      "فريق من المهندسات يجمعنا الطموح والشغف، ونحوّل التحديات إلى إنجازات. نقدّم حلولاً تقنية في البرمجة والبيانات والأنظمة المدمجة والاستراتيجيات، ونؤمن بأن الابتكار يبدأ بفكرة ويكبر بالشغف ويتحقق بالعمل الجماعي.",
    fact_location_value: "غرفة حائل التجارية، حائل، المملكة العربية السعودية",
    achievements_lead: "مسيرة عملية في الواجهات الحكومية، الهيكلة التقنية، والابتكار.",
    ach1_title: "بناء واجهات حكومية",
    ach1_desc: "تصميم وتطوير واجهات رقمية لمشاريع حكومية.",
    ach2_title: "إعادة تصحيح الهيكل",
    ach2_desc: "إعادة هيكلة الأنظمة وتحسين البنية التقنية.",
    ach3_title: "هاكاثون طيف لينك",
    ach3_desc: "مشاركة في الهاكاثون والفوز بالمركز الثاني.",
    ach4_title: "تقارير التحول الرقمي",
    ach4_desc: "إعداد تقارير تقنية حول التحول الرقمي.",
    ach5_title: "منصة عود السعودية",
    ach5_desc: "بناء منصة لحل مشاكل البيئة والاستثمار فيها، والفوز بالمركز الأول في هاكاثون جادةثون في حائل.",
    ach6_title: "AgentX الشرقية",
    ach6_desc:
      "مشاركة بمنصة عود السعودية بعد تطويرها بتقنية الأردوينو والدرون، والتأهل للمرحلة الثانية في AgentX المنطقة الشرقية.",
    ach7_title: "نظام Quantum-Safe Health Insurance",
    ach7_desc:
      "معالجة تلاعب بعض المستشفيات بفحوصات وعلاجات مكررة غير مبررة، مما يعرّض المريض لمخاطر صحية ويستنزف رصيده التأميني.",
    ach8_title: "نظام Quantum Safe Network — هاكاثون فضاء أجاء",
    ach8_desc: "حماية البيانات والمعاملات المالية ضد مخاطر الاختراق الكمومي المستقبلي.",
    ach9_title: "مشروع عشيبة السعودية — هاكاثون وزارة السياحة",
    ach9_desc: "وكيل ذكي (Agent) لمساعدة السياح والزوار.",
    alt_hail_muni: "أمانة منطقة حائل",
    alt_hail_emirate: "إمارة منطقة حائل",
    alt_taiflink: "مركز طيف لينك",
    alt_oud: "منصة عود السعودية",
    alt_agentx: "AgentX",
    alt_ksu: "جامعة الملك سعود",
    alt_aja: "هاكاثون فضاء أجاء",
    alt_tourism: "وزارة السياحة",
    alt_ashaiba: "عشيبة",
    members_lead: "قائدة الفريق والأعضاء — تخصصات متكاملة لصناعة حلول تقنية.",
    role_leader: "قائدة الفريق",
    name_munira: "منيرة فهيد الشمري",
    name_nouf: "نوف نايف الشمري",
    name_mona: "منى مرشد الشمري",
    name_abeer: "عبير الشمري",
    name_falak: "فلك سعد الدهام",
    name_anfal: "أنفال غانم الركاد",
    name_tala: "تالا المرمش",
    name_tarfah: "ترفه ثامر الشمري",
    spec_munira: "علوم حاسب",
    spec_nouf: "مهندسة حاسب",
    spec_mona: "علوم حاسب",
    spec_abeer: "هندسة برمجيات",
    spec_falak: "هندسة برمجيات",
    spec_anfal: "هندسة برمجيات",
    spec_tala: "هندسة شبكات واتصالات",
    spec_tarfah: "الإعلام",
    duty_munira: "مهندسة تطوير أنظمة برمجية | متخصصة في شبكات وتقنيات الكموم",
    duty_nouf: "مهندسة أنظمة مدمجة",
    duty_mona: "مهندسة واجهات ومحللة بيانات",
    duty_abeer: "مهندسة في الاستراتيجيات",
    duty_falak: "مراجعة ومدققة جودة البرمجيات",
    duty_anfal: "كتابة محتوى، تطوير مواقع ويب بلغة HTML",
    duty_tala: "تطوير الأفكار، علاقات اجتماعية",
    duty_tarfah: "صناعة المحتوى الإعلامي، وإدارة التواصل الرقمي، والتغطيات الإعلامية للمشاريع التقنية",
    contacts_munira: "وسائل التواصل لمنيرة",
    contacts_nouf: "وسائل التواصل لنوف",
    contacts_mona: "وسائل التواصل لمنى",
    contacts_abeer: "وسائل التواصل لعبير",
    contacts_falak: "وسائل التواصل لفلك",
    contacts_anfal: "وسائل التواصل لأنفال",
    contacts_tala: "وسائل التواصل لتالا",
    contacts_tarfah: "وسائل التواصل لترفه",
    contact_lead: "للشراكات والاستفسارات راسلوا الفريق مباشرة، أو تواصلوا مع أي عضوة من الأعضاء.",
    footer_name: "صقور طويق حائل",
    visits_label: "عدد زوار الموقع:",
    footer_about: "فريق تقني نسائي سعودي من حائل، نقدّم حلولًا في تطوير المواقع والأنظمة والأجهزة الذكية وتحليل البيانات.",
    footer_links: "روابط سريعة",
    footer_reach: "معلومات التواصل",
    rights: "جميع الحقوق محفوظة.",
    short_munira: "منيرة",
    short_nouf: "نوف",
    short_mona: "منى",
    short_abeer: "عبير",
    short_falak: "فلك",
    short_anfal: "أنفال",
    short_tala: "تالا",
    short_tarfah: "ترفه",
    action_call: "اتصال ب{name}",
    action_email: "إيميل {name}",
    action_linkedin: "لينكدإن {name}",
    action_github: "قيت هب {name}",
    action_portfolio: "بورتفوليو {name}",
    action_cv: "عرض سيرة {name} الذاتية",
  },
  en: {
    dir: "ltr",
    title: "Tuwaiq Falcons | صقور طويق — Women's Tech Team, Hail",
    description: "Tuwaiq Falcons (صقور طويق) from Hail — an all-Saudi women's tech team offering web, systems, Arduino, data analysis and KPI services.",
    lang_code: "ع",
    lang_label: "التبديل إلى العربية",
    menu: "Menu",
    brand: "Tuwaiq Falcons",
    nav_services: "Services",
    cta_request: "Request a service",
    cta_services: "Browse our services",
    why1_title: "An all-women team",
    why1_desc: "Women engineers and creators from Hail, working as one team from idea to delivery.",
    why2_title: "100% Saudi",
    why2_desc: "National talent that understands the needs of local organizations and the market.",
    why3_title: "9+ years of experience",
    why3_desc: "Combined experience in programming, data, embedded systems and media.",
    why4_title: "Trusted collaborations",
    why4_desc: "We have worked with Hail Region Municipality, the Emirate of Hail Region and others.",
    why5_title: "Award winners",
    why5_desc: "1st place at Jadahthon Hail and 2nd place at the TaifLink Hackathon.",
    services_title: "Our services",
    services_lead: "End-to-end technical solutions for organizations, companies and entrepreneurs, from idea to launch.",
    svc_request: "Request this service",
    grp_build: "Digital builds",
    grp_devices: "Smart devices",
    grp_data: "Data & strategy",
    grp_ai: "AI & content",
    ach_group_awards: "Awards & hackathons",
    ach_group_gov: "Government projects",
    custom_title: "Have a different idea?",
    custom_text: "We'll design a solution around your needs. Get in touch and we'll set up a consultation.",
    custom_cta: "Request a consultation",
    custom_linkedin: "Message us on LinkedIn",
    sp_title: "Our success partners",
    sp_lead: "Organizations that trusted us and worked alongside us.",
    sp_taiflink: "TaifLink Center",
    sp_oqol: "Oqol Professional Development",
    sp_multiskills: "Multi-Skills Self-Development Association",
    sp_nashat: "Nashat Community Sports",
    sp_waleed: "Waleed Alotaibi Real Estate",
    place_1: "1st place",
    place_2: "2nd place",
    place_6: "6th place",
    place_stage2: "Qualified for stage two",
    place_hackathon: "Healthathon",
    channels_title: "Team channels",
    channel_tiktok: "TikTok",
    channel_x: "Our X account",
    channel_instagram: "Instagram",
    doc_qr_alt: "QR code to verify the freelance document",
    doc_label: "Freelance document",
    doc_note: "We work under an official freelance document. Scan the code to verify it.",
    privacy_link: "Privacy policy",
    terms_link: "Terms of use",
    member_login: "Members sign in",
    legal_label: "Site links",
    svc1_title: "Websites & platforms",
    svc1_desc: "Company websites and multi-user platforms that run smoothly on every device.",
    svc2_title: "UI/UX design",
    svc2_desc: "Clear interfaces and well-planned user experiences for websites and apps.",
    svc3_title: "Custom admin systems",
    svc3_desc: "Systems to manage operations, staff, requests and permissions.",
    svc4_title: "Arduino & IoT",
    svc4_desc: "Prototypes and smart devices built with Arduino and sensors, connected to apps.",
    svc5_title: "Drones & smart systems",
    svc5_desc: "Drones combined with sensors and software to collect data and monitor sites.",
    svc6_title: "Data analysis & dashboards",
    svc6_desc: "Interactive dashboards that turn your data into clear decisions.",
    svc7_title: "KPIs & strategy",
    svc7_desc: "Measurable performance indicators and plans tied to your organization's goals.",
    svc8_title: "AI agents",
    svc8_desc: "Smart assistants that serve your customers and answer their questions around the clock.",
    svc9_title: "Security & quantum-safe protection",
    svc9_desc: "Raising awareness of future quantum hacking risks and why preparing for them matters to protect data and transactions.",
    svc9_note: "Awareness content, not an offered service",
    svc10_title: "Software quality assurance",
    svc10_desc: "Testing and reviewing systems before launch for performance and stability.",
    svc11_title: "Digital transformation & reports",
    svc11_desc: "Assessing where you are and preparing practical reports and plans for going digital.",
    svc12_title: "Digital content & media",
    svc12_desc: "Content creation, account management and media coverage for tech projects.",
    nav_label: "Main menu",
    nav_about: "About",
    nav_achievements: "Achievements",
    nav_members: "Members",
    nav_news: "News",
    news_title: "Latest news",
    news_lead: "A selection of our latest posts on X and LinkedIn.",
    news_x: "X",
    news_linkedin: "LinkedIn",
    news_x_fallback: "This post can't be shown here right now. Open it on our X profile.",
    news_x_post: "Read the post",
    news_prev: "Previous post",
    news_next: "Next post",
    news_track: "Our latest posts",
    news_x_title: "Tuwaiq Falcons post on X",
    news_x_cta: "Open our X profile",
    news_li_fallback: "See our latest posts and project news on the team's LinkedIn page.",
    news_li_cta: "Open our LinkedIn page",
    news_li_title: "Tuwaiq Falcons post on LinkedIn",
    news_li_open: "Read the post",
    nav_contact: "Contact",
    tiktok: "Tuwaiq Falcons on TikTok",
    x_company: "Tuwaiq Falcons on X",
    instagram_company: "Tuwaiq Falcons on Instagram",
    linkedin_company: "Tuwaiq Falcons on LinkedIn",
    partnership_email: "Partnership email",
    partnership_linkedin: "Team LinkedIn",
    partnerships_title: "Partnerships that create impact",
    partnerships_lead:
      "The Tuwaiq Falcons Hail women's team opens its doors to fruitful partnerships and collaborations with organizations, institutions, and initiatives. We believe innovation begins when ideas come together, and that working jointly creates greater opportunities and a more lasting impact. We welcome every partnership that unites us around ambition and turns ideas into achievements.",
    hero_label: "Team introduction",
    logo_alt: "Tuwaiq Falcons (صقور طويق) Hail logo",
    hero_title: "We soar above the peaks",
    hero_lede:
      "At Tuwaiq Falcons, we believe passion has no limits. We draw inspiration from our nation's ambition that settles for nothing less than the summit. We innovate today to build tomorrow's solutions, and we surround ourselves with promising talent to create a real impact that reaches the sky.",
    about_lead:
      "We are a team of women engineers united by ambition and passion, turning challenges into achievements. We deliver technical solutions in programming, data, embedded systems and strategy, and we believe innovation starts with an idea, grows with passion, and is realized through teamwork.",
    fact_location_value: "Hail Chamber of Commerce, Hail, Saudi Arabia",
    achievements_lead: "A practical journey in government interfaces, technical restructuring, and innovation.",
    ach1_title: "Building government interfaces",
    ach1_desc: "Designing and developing digital interfaces for government projects.",
    ach2_title: "Restructuring",
    ach2_desc: "Reorganizing systems and improving the technical architecture.",
    ach3_title: "TaifLink Hackathon",
    ach3_desc: "Participating in the hackathon and winning second place.",
    ach4_title: "Digital transformation reports",
    ach4_desc: "Preparing technical reports on digital transformation.",
    ach5_title: "Oud Saudiya platform",
    ach5_desc:
      "Building a platform to solve environmental challenges and invest in them, and winning first place at Jadahthon in Hail.",
    ach6_title: "AgentX Eastern Province",
    ach6_desc:
      "Participating with the Oud Saudiya platform after developing it with Arduino and drone technology, and qualifying for the second stage of AgentX in the Eastern Province.",
    ach7_title: "Quantum-Safe Health Insurance",
    ach7_desc:
      "Addressing some hospitals' manipulation through repeated, unjustified tests and treatments, which puts patients at health risk and drains their insurance balance.",
    ach8_title: "Quantum Safe Network — Aja Space Hackathon",
    ach8_desc: "Protecting data and financial transactions against future quantum-computing threats.",
    ach9_title: "Ashaiba Saudi project — Ministry of Tourism Hackathon",
    ach9_desc: "An AI agent to help tourists and visitors.",
    alt_hail_muni: "Hail Region Municipality",
    alt_hail_emirate: "Emirate of Hail Region",
    alt_taiflink: "TaifLink Center",
    alt_oud: "Oud Saudiya platform",
    alt_agentx: "AgentX",
    alt_ksu: "King Saud University",
    alt_aja: "Aja Space Hackathon",
    alt_tourism: "Ministry of Tourism",
    alt_ashaiba: "Ashaiba",
    members_lead: "Team leader and members — complementary specialties for building technical solutions.",
    role_leader: "Team leader",
    name_munira: "Munirah Fuhaid Al-Shammari",
    name_nouf: "Nouf Naif Al-Shammari",
    name_mona: "Mona Murshid Al-Shammari",
    name_abeer: "Abeer Al-Shammari",
    name_falak: "Falak Saad Al-Daham",
    name_anfal: "Anfal Ghanem Al-Rakad",
    name_tala: "Tala Al-Mermesh",
    name_tarfah: "Tarfah Thamer Al-Shammari",
    spec_munira: "Computer science",
    spec_nouf: "Computer engineer",
    spec_mona: "Computer science",
    spec_abeer: "Software engineering",
    spec_falak: "Software engineering",
    spec_anfal: "Software engineering",
    spec_tala: "Networks and communications engineering",
    spec_tarfah: "Media",
    duty_munira: "Software systems development engineer | Specialist in networks and quantum technologies",
    duty_nouf: "Embedded systems engineer",
    duty_mona: "Interface engineer and data analyst",
    duty_abeer: "Strategy engineer",
    duty_falak: "Software quality reviewer and auditor",
    duty_anfal: "Content writing, HTML web development",
    duty_tala: "Idea development, social relations",
    duty_tarfah: "Media content creation, digital communications management, and media coverage of technical projects",
    contacts_munira: "Munira contact options",
    contacts_nouf: "Nouf contact options",
    contacts_mona: "Mona contact options",
    contacts_abeer: "Abeer contact options",
    contacts_falak: "Falak contact options",
    contacts_anfal: "Anfal contact options",
    contacts_tala: "Tala contact options",
    contacts_tarfah: "Tarfah contact options",
    contact_lead: "For partnerships and enquiries, write to the team directly, or reach any member below.",
    footer_name: "Tuwaiq Falcons Hail",
    visits_label: "Site visitors:",
    footer_about: "An all-Saudi women's tech team from Hail, building websites, systems, smart devices and data solutions.",
    footer_links: "Quick links",
    footer_reach: "Contact details",
    rights: "All rights reserved.",
    short_munira: "Munira",
    short_nouf: "Nouf",
    short_mona: "Mona",
    short_abeer: "Abeer",
    short_falak: "Falak",
    short_anfal: "Anfal",
    short_tala: "Tala",
    short_tarfah: "Tarfah",
    action_call: "Call {name}",
    action_email: "Email {name}",
    action_linkedin: "LinkedIn — {name}",
    action_github: "GitHub — {name}",
    action_portfolio: "Portfolio — {name}",
    action_cv: "View {name}'s CV",
  },
};

// Storage can throw (private mode, blocked cookies): never let it stop the page.
const readStore = (store, key) => {
  try {
    return window[store].getItem(key);
  } catch (error) {
    return null;
  }
};
const writeStore = (store, key, value) => {
  try {
    window[store].setItem(key, value);
  } catch (error) {}
};

const getLang = () => (readStore("localStorage", LANG_KEY) === "en" ? "en" : "ar");

const applyLanguage = (lang) => {
  const pack = I18N[lang] || I18N.ar;
  document.documentElement.lang = lang;
  document.documentElement.dir = pack.dir;
  document.title = pack.title;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", pack.description);

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (pack[key]) el.textContent = pack[key];
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    if (pack[key]) el.setAttribute("aria-label", pack[key]);
  });

  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.getAttribute("data-i18n-title");
    if (pack[key]) el.setAttribute("title", pack[key]);
  });

  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    const key = el.getAttribute("data-i18n-alt");
    if (pack[key]) el.setAttribute("alt", pack[key]);
  });

  document.querySelectorAll("[data-action][data-person]").forEach((el) => {
    const actionKey = `action_${el.dataset.action}`;
    const nameKey = `short_${el.dataset.person}`;
    const template = pack[actionKey];
    const name = pack[nameKey];
    if (!template || !name) return;
    const label = template.replace("{name}", name);
    el.setAttribute("aria-label", label);
    el.setAttribute("title", label);
  });

  const toggle = document.querySelector("#lang-toggle");
  if (toggle) {
    const code = toggle.querySelector(".lang-code");
    if (code) code.textContent = pack.lang_code;
    toggle.setAttribute("aria-label", pack.lang_label);
    toggle.setAttribute("title", pack.lang_label);
  }
};

const currentLang = getLang();
applyLanguage(currentLang);

const langToggle = document.querySelector("#lang-toggle");
if (langToggle) {
  langToggle.addEventListener("click", () => {
    const next = getLang() === "ar" ? "en" : "ar";
    writeStore("localStorage", LANG_KEY, next);
    applyLanguage(next);
  });
}

// Mobile menu: close on outside click, Escape, or when a link inside is followed.
const mobileMenu = document.querySelector("#mobile-menu");

if (mobileMenu) {
  mobileMenu.querySelectorAll(".header-menu-panel a").forEach((link) => {
    link.addEventListener("click", () => mobileMenu.removeAttribute("open"));
  });

  document.addEventListener("click", (event) => {
    if (!mobileMenu.contains(event.target)) mobileMenu.removeAttribute("open");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !mobileMenu.open) return;
    mobileMenu.removeAttribute("open");
    mobileMenu.querySelector("summary")?.focus();
  });
}

// Latest news: each card shows one chosen post from X or LinkedIn. The
// embeds load only when the section comes near the screen, so visitors who
// never scroll there don't contact either site.
const newsSection = document.querySelector("#news");

const showNewsFallback = (card) => {
  card.querySelector(".news-embed")?.remove();
  const fallback = card.querySelector(".news-fallback");
  if (fallback) fallback.hidden = false;
};

// LinkedIn: accepts a post link ("...-share-123", "...-ugcPost-123",
// "...-activity-123"), an "Embed this post" src, or a bare urn.
const linkedinEmbedUrl = (value) => {
  const found =
    value.match(/urn:li:(share|ugcPost|activity):(\d{10,})/) ||
    value.match(/(share|ugcPost|activity)-(\d{10,})/);
  if (!found) return null;
  return `https://www.linkedin.com/embed/feed/update/urn:li:${found[1]}:${found[2]}?collapsed=1`;
};

// X: accepts a post link like x.com/<user>/status/<id>.
const xEmbedUrl = (value) => {
  const found = value.match(/status(?:es)?\/(\d{10,})/);
  if (!found) return null;
  const lang = getLang() === "en" ? "en" : "ar";
  return `https://platform.twitter.com/embed/Tweet.html?id=${found[1]}&theme=dark&dnt=true&lang=${lang}`;
};

const loadNewsPost = (card) => {
  const value = (card.dataset.post || "").trim();
  const platform = card.dataset.platform;
  const src = platform === "x" ? xEmbedUrl(value) : linkedinEmbedUrl(value);
  const holder = card.querySelector(".news-embed");
  if (!src || !holder) {
    showNewsFallback(card);
    return;
  }
  const pack = I18N[getLang()] || I18N.ar;
  const frame = document.createElement("iframe");
  frame.src = src;
  frame.title = platform === "x" ? pack.news_x_title : pack.news_li_title;
  frame.tabIndex = -1;
  frame.addEventListener("error", () => showNewsFallback(card));
  holder.appendChild(frame);

  // The whole post opens the original; the visible link below does the same
  // for keyboard and screen-reader users.
  const open = card.querySelector(".news-open");
  if (open) {
    const cover = document.createElement("a");
    cover.className = "news-cover";
    cover.href = open.href;
    cover.target = "_blank";
    cover.rel = "noopener noreferrer";
    cover.tabIndex = -1;
    cover.setAttribute("aria-hidden", "true");
    holder.appendChild(cover);
  }
};

// Slider: the arrows move by one card; swipe and trackpad scroll natively.
// In right-to-left pages "next" moves left, so steps follow the page direction.
const newsTrack = document.querySelector("#news-track");
const newsNavs = document.querySelectorAll(".news-nav");

if (newsTrack && newsNavs.length) {
  const cardStep = () => {
    const card = newsTrack.querySelector(".news-card");
    if (!card) return newsTrack.clientWidth;
    const gap = parseFloat(getComputedStyle(newsTrack).columnGap) || 0;
    return card.getBoundingClientRect().width + gap;
  };

  const updateNav = () => {
    const max = newsTrack.scrollWidth - newsTrack.clientWidth;
    const pos = Math.abs(newsTrack.scrollLeft);
    newsNavs.forEach((button) => {
      const step = Number(button.dataset.step);
      button.disabled = max <= 2 || (step < 0 ? pos <= 2 : pos >= max - 2);
    });
  };

  newsNavs.forEach((button) => {
    button.addEventListener("click", () => {
      const rtl = getComputedStyle(newsTrack).direction === "rtl";
      newsTrack.scrollBy({ left: Number(button.dataset.step) * cardStep() * (rtl ? -1 : 1), behavior: "smooth" });
    });
  });

  newsTrack.addEventListener("scroll", updateNav, { passive: true });
  window.addEventListener("resize", updateNav);
  if (langToggle) langToggle.addEventListener("click", () => window.requestAnimationFrame(updateNav));
  updateNav();
}

if (newsSection) {
  const loadNews = () => newsSection.querySelectorAll(".news-post").forEach(loadNewsPost);
  if ("IntersectionObserver" in window) {
    const newsObserver = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        newsObserver.disconnect();
        loadNews();
      },
      { rootMargin: "400px 0px" }
    );
    newsObserver.observe(newsSection);
  } else {
    loadNews();
  }
}

if (year) {
  year.textContent = String(new Date().getFullYear());
}

// Visitor counter: the total lives in the site's own database, behind
// /api/visits. A visit is counted (POST) once per browser session; later
// pages in the same session only read the total (GET).
const visitCounter = document.querySelector("#visit-counter");
const visitCount = document.querySelector("#visit-count");
if (visitCounter && visitCount) {
  const counted = readStore("sessionStorage", "visitCounted") === "1";
  fetch("/api/visits", { method: counted ? "GET" : "POST", cache: "no-store" })
    .then((response) => (response.ok ? response.json() : Promise.reject()))
    .then((data) => {
      if (typeof data.visits !== "number" || data.visits <= 0) return;
      writeStore("sessionStorage", "visitCounted", "1");
      visitCount.textContent = data.visits.toLocaleString("en-US");
      visitCounter.hidden = false;
    })
    .catch(() => {});
}

const onScroll = () => {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 24);
};

onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

if ("IntersectionObserver" in window && members.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  members.forEach((item, index) => {
    item.style.transitionDelay = `${index * 80}ms`;
    observer.observe(item);
  });
} else {
  members.forEach((item) => item.classList.add("is-visible"));
}
