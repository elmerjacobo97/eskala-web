import type { Dictionary } from "../dictionary";

const en = {
  meta: {
    title: "Eskala by Elmer Jacobo | Full-stack developer",
    description:
      "Freelance full-stack developer in Trujillo, Peru, working with clients in Latin America and remotely. I build landing pages, websites, mobile apps, and custom software.",
    ogAlt: "Eskala by Elmer Jacobo, freelance full-stack developer: websites, mobile apps, and software",
  },

  nav: {
    label: "Main",
    services: "What I build",
    projects: "Projects",
    resources: "Resources",
    experience: "Experience",
    process: "How I work",
    about: "About",
    contact: "Contact",
    collaborate: "Collaborate",
    blog: "Blog",
    menu: "Menu",
    close: "Close",
    skipToContent: "Skip to content",
    switchTo: "View in Spanish",
    theme: "Change theme",
    activateLight: "Activate light mode",
    activateDark: "Activate dark mode",
    search: "Search site",
    backToTop: "Back to top",
    backHome: "Back to home",
    tocTitle: "On this page",
  },

  hero: {
    byline: "by Elmer Jacobo",
    role: "Full-stack developer",
    statement: "I build landing pages, websites, mobile apps, and custom software for businesses.",
    supporting:
      "I work with you from idea to launch: design, development, payments, and a foundation your team can maintain. Freelance, remote from Peru.",
    meta: ["Trujillo, PE", "Remote · UTC−5"],
    available: "Available for projects",
    whatsappCta: "Message me on WhatsApp",
    projectsCta: "View projects",
    trust: [
      { value: "{years}+", label: "years building" },
      { value: "380+", label: "active users" },
      { value: "3", label: "countries with an app" },
    ],
    scroll: "Explore",
  },

  ticker: {
    label: "Stack",
  },

  projects: {
    title: "Projects",
    lead: "Eskala is where I publish the tools I build for real problems in my daily work. Several are open source.",
    openProject: "Open project",
    viewDetails: "View details",
    close: "Close",
    openLive: "View live",
    openRepo: "Source code",
    stackLabel: "Stack",
  },

  experience: {
    title: "Experience",
    lead: "Products from companies and clients I worked on. I explain what I did in each one.",
    contribution: "Professional contribution",
    role: "Role",
    openProject: "Open project",
    productsUnit: "products",
    viewDetails: "View details",
    close: "Close",
    openLive: "Visit site",
    openRepo: "Source code",
    stackLabel: "Stack",
  },

  about: {
    title: "About",
    bio: [
      "I am Elmer Jacobo, a full-stack developer. Eskala is my brand: here I build websites, apps, and software for businesses, and share the tools and articles that come out of that work.",
      "I connect every business decision to a clear interface and a technical foundation the team can maintain.",
      "I have spent more than {years} years building web and mobile products that people use every day: dashboards, subscription platforms, payments, and internal tools. In my current work I led technical decisions for a platform with more than 200 active users, updated its technical base, and integrated Stripe payments.",
      "I can join to define a first version, improve something that already has users, or bring order to a system that keeps getting harder to change. You do not need everything figured out; just tell me what you want to achieve or what is slowing you down.",
    ],
    cvCta: "Download CV",
    stats: [
      { value: "{years}+", label: "years building" },
      { value: "380+", label: "active users" },
      { value: "4+", label: "products in production" },
    ],
    portraitAlt: "Portrait of Elmer Jacobo Otiniano",
    activity: {
      label: "GitHub activity",
      summary: "contributions in the last year",
      cta: "View GitHub profile",
      tabs: {
        trend: "Trend",
        calendar: "Calendar",
      },
      stats: {
        activeDays: "Active days",
        bestStreak: "Best streak",
        peakMonth: "Peak month",
        daysUnit: "days",
      },
      chart: {
        monthlyAria: "Monthly GitHub contributions over the last 12 months",
        heatmapAria: "Annual GitHub contributions calendar. Use the arrow keys to change the day.",
        contributionSingular: "contribution",
        contributionPlural: "contributions",
        noContributions: "No contributions",
        activeDaysShort: "active days",
        pixelLegend: "Each square is {count} contributions",
        ofYearShort: "of year",
        ofTotalShort: "of",
        hoverHint: "Hover or select a period to inspect details",
        less: "Less",
        more: "More",
      },
      languages: {
        label: "Languages in public repos",
        reposUnit: "repos",
        pixelLegend: "each square is 1%",
        other: "Other",
      },
    },
  },

  story: {
    title: "My story",
    lead: "How I went from being afraid of computers to working as a full-stack developer.",
    cta: "Read my story",
    back: "Back to About",
    nextTitle: "Are you learning?",
    nextBody: "I share free guides to the tools I use and articles about what I learn along the way.",
    resourcesCta: "See free guides",
    blogCta: "Read the blog",
    sections: [
      {
        id: "before",
        title: "Before programming",
        paragraphs: [
          "In high school I had no interest in technology. If anything, it scared me: they taught us the basics of using a computer, and I felt I would never get the hang of it.",
          "I had applied to university, with business administration in mind and another degree as my second choice. It didn't work out. None of that had anything to do with programming.",
          "It was my family who encouraged me to try technology. They said it was a good career and that finding a job was \"easy\". I put easy in quotes, and you'll soon see why.",
          "I thought about enrolling at a technical institute in my city. First I asked for the curriculum, went over it with a relative, and we decided I could start on my own.",
        ],
      },
      {
        id: "learning",
        title: "Learning from scratch",
        paragraphs: [
          "I started in 2020, in the middle of the pandemic, with YouTube videos and courses from EDteam. When I say from scratch, I mean it: I knew nothing about programming.",
          "I lost my fear of the computer by using it. I got better with the mouse, typed faster, and explored tools. Before I knew it, I was writing code.",
          "The first year was hard. I struggled with concepts that seem simple to me today. I got bored, I felt overwhelmed, and I started to lose the desire to get into this world. Even so, I kept going.",
          "I kept going because I needed to work and because my family encouraged me. Around that time I took some Cisco courses that gave certificates, and I was proud to tell my family about them. They said I was on the right track.",
          "In my second year I found Juan Pablo De la torre's courses on Udemy, and they opened my eyes. I watched him build real projects with HTML, CSS, and JavaScript, and I liked it more each time. That's when I grew fond of this.",
          "The first project that made me proud, if I remember correctly, was a real estate site with houses for sale. It was from a course, and I built it by following the tutorial.",
          "Then I tried to make something similar on my own. It came out so ugly that I ended up deleting it, so I can't show it to you. After that came libraries, frameworks, and more courses.",
        ],
      },
      {
        id: "job-search",
        title: "A year of job hunting",
        paragraphs: [
          "There came a point when I wanted to earn my own salary. I didn't have a university degree, so I looked at companies abroad. It took me about a year to find a job.",
          "During that time a few freelance clients came to me to fix projects that already existed. It was someone else's code, and I fixed what didn't look right: carousels, sidebars, pages that didn't adapt to mobile. For a long time I didn't even count it as experience, but it was.",
          "I also had many interviews, with companies in Chile, Colombia, and Panama, among others. Several I didn't pass. Others I did, but they never contacted me again. With some we agreed to talk on a certain day, and that day nothing happened.",
          "Of the ones I didn't pass, I remember a live test: fetch data from an API with React, display it, and style it while they watched me work. That day I didn't pull it off. Today it seems simple to me.",
          "All of it was frustrating. I came to think this wasn't for me and that I should have spent those years on something else.",
        ],
      },
      {
        id: "first-job",
        title: "My first job",
        paragraphs: [
          "In 2023 ABEHA, a company in Mexico that was looking for a React Native developer, contacted me. I went through the process, passed, and started in June.",
          "With my first paycheck I bought a monitor. I had sold the ones I had when I was studying, and my Mac's screen was too small for me.",
          "I was nervous in those first days. Some projects were new and others were already up and running, I wasn't fluent in Git, and I was afraid of breaking something. My confidence grew as I felt more comfortable at the company.",
          "That first job changed my life.",
        ],
      },
      {
        id: "today",
        title: "What I do today",
        paragraphs: [
          "I'm still at ABEHA. I joined to build mobile apps and gradually moved into other areas: backend with Laravel, databases, and DevOps, with deployments, servers, and certificates on Google Cloud and AWS.",
          "I'm more of an introvert: I try to solve things on my own first, and if I can't, I ask for help. AI has been very useful for that, especially for understanding other people's code. I also work faster with it, but it's my job to review what changed in the code, and for that you need to know the basics.",
          "In 2023 I was afraid of breaking something with Git. Now I'm in charge of several projects: other developers send me their merge requests, and I read, review, and approve them.",
        ],
      },
      {
        id: "starting-out",
        title: "If you are just starting",
        paragraphs: [
          "If you dream of becoming a full-stack developer, keep going. I started knowing nothing and afraid I would never learn to use a computer.",
          "I won't tell you it's quick, either. It took me a long time, between studying and getting my first job. There were courses I didn't understand and interviews I didn't pass, and more than once I wondered if I was wasting my time.",
          "What helped me was finding someone who taught with real projects, and building my own even when they came out ugly. If your first page looks horrible to you today, you're right where I was.",
        ],
      },
    ],
  },

  services: {
    title: "Services",
    lead: "I choose the delivery based on what your business needs: from a landing page to a custom system. We can also start with a short session to define what will be done.",
    weeksUnit: "weeks",
    cta: "Get a quote",
    unsureTitle: "Not sure which one fits?",
    unsureBody:
      "We can talk for 30 minutes to define what to build first, what it costs, and where to start.",
    unsureCta: "Go to contact",
  },

  process: {
    title: "Process",
    lead: "I show you the work as it happens. We discuss changes before they become code, and every week you have something you can open.",
  },

  resources: {
    title: "Resources",
    lead: "PDF guides and cheatsheets I use day to day. Open them here or download them for free.",
    exploreInteractiveLabel: "Explore microinteractions",
    interactiveFormatLabel: "Interactive",
    demosUnit: "demos",
    openLabel: "Open",
    downloadLabel: "Download",
    formatLabel: "PDF",
    pagesUnit: "pp.",
    viewAllLabel: "View all resources",
    backToResources: "Back to resources",
    filterLabel: "Filter this guide",
    filterPlaceholder: "Command, shortcut, or topic...",
    filterNoResults: "No commands match that filter.",
    copyHint: "Click any command to copy it",
    copiedLabel: "Copied",
    languageBadge: "In Spanish",
    languageNotice: "This resource is written in Spanish; commands and code snippets are universal.",
    ogAlt: "PDF guides and cheatsheets by Eskala: Claude Code, React, Next.js, Laravel, and more",
    searchLabel: "Search resources",
    searchPlaceholder: "Title, technology, or tag...",
    clearSearch: "Clear search",
    noResults: "No resources match that search.",
    allKindsLabel: "All",
    kindLabels: {
      interactive: "Interactive",
      checklist: "Checklists",
      cheatsheet: "Cheatsheets",
    },
  },

  microinteractions: {
    title: "Microinteractions",
    lead: "Buttons, inputs, and interface details that respond when someone uses them. Try them live and copy the AI prompt or the React + Tailwind + Framer Motion code. No sign-up.",
    usageNote: "You can use and modify these prompts and snippets for free, including in commercial projects. No credit needed.",
    metaTitle: "Free web microinteractions",
    copyPrompt: "Copy prompt",
    copiedPrompt: "Prompt copied",
    copyCode: "Copy code",
    copiedCode: "Code copied",
    viewCode: "View code",
    requirementsLabel: "Requirements",
    allCategories: "All",
    categories: {
      buttons: "Buttons",
      inputs: "Inputs",
      navigation: "Navigation",
      cards: "Cards",
      feedback: "Feedback",
      text: "Text",
    },
    demos: {
      holdToConfirm: {
        idle: "Hold to delete",
        holding: "Keep holding…",
        confirmed: "Deleted",
      },
      slidingTabs: {
        tablistLabel: "Project type",
        items: [
          {
            id: "landing",
            label: "Landing",
            caption: "One focused page built to convert.",
          },
          {
            id: "webapp",
            label: "Web App",
            caption: "Custom dashboard with users and roles.",
          },
          {
            id: "saas",
            label: "SaaS",
            caption: "Recurring product with subscriptions.",
          },
        ],
      },
      springSwitch: {
        label: "Receive updates",
        on: "Enabled",
        off: "Disabled",
      },
      spotlightCard: {
        kicker: "01 · Spotlight",
        title: "Reactive surface",
        description: "Soft radial glow with smooth inertia following the cursor.",
      },
      floatingSlider: {
        ariaLabel: "Estimated budget",
        prefix: "USD",
      },
      submitStateButton: {
        idle: "Send inquiry",
        loading: "Sending…",
        success: "Sent",
      },
      magneticDock: {
        navLabel: "Quick shortcuts",
        items: ["Home", "Projects", "Resources", "Blog", "Contact"],
      },
      tiltCard: {
        badge: "3D · Perspective",
        title: "Interactive card",
        meta: "Spring tilt + subtle glare",
      },
      likeBurst: {
        likeLabel: "Like",
        unlikeLabel: "Remove like",
      },
      otpCode: {
        digitLabel: "Digit",
        hint: "Type or paste 6 digits",
        verified: "Code verified",
        reset: "Reset",
      },
      springMenu: {
        trigger: "Share",
        items: [
          { id: "copy", label: "Copy link", feedback: "Copied" },
          { id: "whatsapp", label: "Send via WhatsApp", feedback: "WhatsApp ready" },
          { id: "email", label: "Send by email", feedback: "Email ready" },
        ],
      },
      stackedCards: {
        toggleLabel: "Expand stacked cards",
        items: [
          { id: "deploy", title: "Production deploy", meta: "main · 180 pages", time: "Now" },
          { id: "payment", title: "Payment confirmed", meta: "Stripe · Pro Plan", time: "2m" },
          { id: "lead", title: "New project inquiry", meta: "Landing + Web App", time: "14m" },
        ],
      },
      slideToConfirm: {
        idle: "Slide to confirm",
        confirmed: "Order confirmed",
        ariaLabel: "Slide to confirm order",
      },
      passwordStrength: {
        inputLabel: "Password",
        placeholder: "Type a password…",
        showLabel: "Show password",
        hideLabel: "Hide password",
        emptyHint: "Password strength",
        levels: ["Weak", "Fair", "Good", "Strong"],
        rules: ["8+ chars", "A–Z", "0–9", "Symbol"],
      },
      expandablePill: {
        status: "Order on the way",
        eta: "12 min",
        detail: "Your courier is 3 blocks away from your address.",
        steps: ["Packed", "On the way", "Delivered"],
      },
      hoverPreviewList: {
        items: [
          { id: "landing", title: "SaaS Landing", tag: "Conversion", year: "2026" },
          { id: "dashboard", title: "FinTech Panel", tag: "Analytics", year: "2026" },
          { id: "mobile", title: "Mobile App", tag: "iOS · Android", year: "2025" },
          { id: "erp", title: "Internal Suite", tag: "Operations", year: "2025" },
        ],
      },
      quantityStepper: {
        addLabel: "Add",
        decreaseLabel: "Decrease quantity",
        removeLabel: "Remove item",
        increaseLabel: "Increase quantity",
        itemMeta: "Pro Plan · USD 49",
      },
      toastStack: {
        trigger: "Show toast",
        dismissLabel: "Dismiss notification",
        messages: [
          "Changes saved",
          "Link copied",
          "Deploy completed",
        ],
      },
      rollingPrice: {
        monthly: "Monthly",
        yearly: "Yearly",
        perMonth: "/ mo",
        saveBadge: "−20%",
      },
      scrambleText: {
        label: "DEPLOY TO PROD",
      },
      copyCommand: {
        command: "pnpm add framer-motion",
        copy: "Copy",
        copied: "Copied",
        ariaLabel: "Copy command to clipboard",
      },
      bookmarkSave: {
        idle: "Save",
        saved: "Saved",
      },
    },
  },

  testimonials: {
    title: "What they say",
    lead: "References from people I have worked with: what they saw in my work, how we collaborated, and what changed in the projects we built together.",
    source: "View original",
  },

  faq: {
    title: "Questions",
    lead: "What people usually ask before we start: how I work, how long it takes, what I need from you, and how we agree on what gets delivered and when.",
  },

  contact: {
    title: "Contact",
    lead: "Tell me what you want to build, improve, or fix. I reply within 24 hours.",
    channelsTitle: "Direct channels",
    whatsapp: "WhatsApp",
    booking: "Book 30 min",
    email: "hola@eskala.dev",
    emailCopied: "Email copied",
    whatsappPrefill:
      "Hi Elmer, I saw your website Eskala and I would like to talk about a project.",
    directNote:
      "You talk straight to me, with no middlemen or account managers. I will tell you clearly if I can help and the best next step.",
    form: {
      name: "Name",
      namePlaceholder: "Your full name",
      email: "Email",
      emailPlaceholder: "you@company.com",
      company: "Company",
      companyPlaceholder: "Optional · Company or project",
      scope: "What needs solving",
      scopeOptions: [
        "Landing page or website",
        "Mobile app",
        "Custom system",
        "Payments, integrations, and internal systems",
        "AI for digital products",
        "AI agent consulting",
        "I am still defining it",
      ],
      message: "Tell me what you want to solve",
      messagePlaceholder:
        "What you are building, your main goal, and any target timeline…",
      submit: "Send message",
      privacyNote: "I use your details only to reply. Nothing is shared.",
      sending: "Sending message…",
      successTitle: "Message sent",
      successBody:
        "I will get back to you within 24 hours. Thanks for writing.",
      errorGeneric:
        "The message could not be sent. Reach me on WhatsApp or email.",
      errors: {
        nameMin: "Enter your name",
        emailInvalid: "Invalid email",
        messageMin: "Tell me a bit more (20 characters minimum)",
        tooFast: "Too fast. Please try again.",
        expired: "The form session expired. Please submit again.",
        rateLimit: "Too many submissions. Try again later.",
        captcha: "Verification failed. Reload the page and try again.",
      },
    },
  },

  footer: {
    localTime: "Local time",
    social: "Social",
    rights: "All rights reserved",
    builtWith: "Next.js · Motion · Tailwind",
    privacy: "Privacy",
  },

  cookies: {
    title: "Cookies",
    body: "I use Google Analytics to learn which resources and articles help the most. It only runs if you accept.",
    privacyLink: "See privacy",
    reject: "Reject",
    accept: "Accept",
    settings: "Change my cookie choice",
  },

  privacy: {
    title: "Privacy",
    lead: "What data this site collects, what I use it for, and how to ask me to delete it.",
    back: "Back to home",
    sections: [
      {
        id: "owner",
        title: "Who is responsible",
        paragraphs: [
          "This site belongs to Elmer Jacobo (Eskala), in Trujillo, Peru. For anything about privacy, write to hola@eskala.dev.",
          "Last updated: December 30, 2026.",
        ],
      },
      {
        id: "forms",
        title: "What you send me",
        paragraphs: [
          "Contact form: your name, your email, your message and, if you fill them in, your company and the type of project. They reach me by email through Resend, and I use them only to reply.",
          "Newsletter: your email, your language, and the status of your subscription. They are stored in Supabase, and the emails are sent with Resend. You can unsubscribe from any email. Your address stays marked as unsubscribed; if you want it deleted completely, write to me.",
          "To stop spam, the forms use Cloudflare Turnstile and a limit on submissions per IP address. In the database, the IP and email used for that limit are stored as a hash, not as readable text.",
        ],
      },
      {
        id: "cookies",
        title: "Cookies and Google Analytics",
        paragraphs: [
          "Google Analytics only loads if you accept. It uses first-party cookies (_ga) and records the pages you visit, the site you came from, your approximate country, your device, and actions such as downloading a resource, copying code, or clicking a contact button.",
          "I do not send it your name, your email, or your messages. Google may process this data outside your country.",
          "You can change your mind at any time. When you withdraw your permission, the site stops sending data to Google and deletes those cookies.",
        ],
      },
      {
        id: "measurement",
        title: "Measurement without cookies",
        paragraphs: [
          "Vercel, which hosts this site, counts visits and measures page speed without cookies.",
          "Your browser also keeps a few preferences: the light or dark theme, your cookie choice, and the articles you already viewed or reacted to. The site only adds up an anonymous total of views and reactions.",
        ],
      },
      {
        id: "third-parties",
        title: "Third-party services",
        paragraphs: [
          "Blog comments use Giscus and GitHub, and they load when you get close to that section. Booking uses Cal.com and loads only if you open it. Each service applies its own privacy policy.",
        ],
      },
      {
        id: "rights",
        title: "Your rights",
        paragraphs: [
          "You can ask me to show, correct, or delete your data, or object to my use of it, by writing to hola@eskala.dev. You can also file a complaint with the data protection authority in your country.",
        ],
      },
    ],
  },

  blog: {
    title: "Blog",
    lead: "I write about how digital products get built and kept alive: decisions, costs, and process for small and mid-sized businesses.",
    searchLabel: "Search articles",
    searchPlaceholder: "Title, topic, or technology...",
    clearSearch: "Clear search",
    noResults: "No articles match that search.",
    allCategories: "All",
    empty: "No posts yet.",
    readPost: "Read article",
    backToBlog: "Back to blog",
    readingUnit: "min read",
    copyCode: "Copy",
    copiedCode: "Copied",
    copyHeadingLink: "Link to this section",
    relatedTitle: "Keep reading",
    viewsOne: "view",
    viewsMany: "views",
    reactionsTitle: "Was this article useful?",
    reactionLabels: {
      like: "Like",
      love: "Love it",
      fire: "Awesome",
    },
    shareTitle: "Share this article",
    shareNative: "Share",
    shareOn: "Share on",
    copyLink: "Copy link",
    linkCopied: "Link copied",
    commentsTitle: "Comments",
    commentsNote: "Comments run on GitHub Discussions: you need a GitHub account to take part.",
    updatedOn: "Updated",
    authorTitle: "About the author",
    authorBio:
      "Full stack developer in Trujillo, Peru. I build websites, apps and systems for businesses, and write here what I learn along the way.",
    loadMore: "Show more articles",
    rssLabel:"RSS Feed",
    ctaTitle: "Let's talk about your project?",
    ctaBody:
      "If you need a website, an app, or a system, tell me about your case and I will reply within 24 hours.",
    cta: "Tell me about your case",
    ctaSubject: "I read your blog and want to talk about my project",
    ctaPrefill:
      "Hi Elmer,\n\nI found your blog and I'd like to talk about a project I want to build or improve.\n\n",
    ogAlt: "The Eskala blog on websites, apps, and software for businesses",
  },

  newsletter: {
    title: "Get new articles by email",
    body: "One email when I publish something new about building and maintaining digital products. No spam.",
    emailLabel: "Email",
    emailPlaceholder: "you@email.com",
    submit: "Subscribe",
    sending: "Sending...",
    privacyNote: "You can unsubscribe any time from any email.",
    successTitle: "Check your inbox",
    successBody:
      "I sent you a link to confirm the subscription. If you do not see it in a few minutes, check spam.",
    errors: {
      emailInvalid: "Enter a valid email address.",
      tooFast: "That was too fast. Please try again.",
      expired: "The form expired. Reload the page and try again.",
      rateLimit: "Too many attempts. Please try again later.",
      captcha: "We couldn't verify you're a person. Reload the page and try again.",
      generic: "I could not process your request. Please try again in a few minutes.",
    },
    email: {
      confirmSubject: "Confirm your blog subscription",
      confirmHeading: "Confirm your subscription",
      confirmBody:
        "You asked to receive new blog articles. Confirm your email with the button below.",
      confirmButton: "Confirm subscription",
      ignoreNote:
        "If this was not you, ignore this email and you will not be subscribed.",
      footerRole: "Full-stack developer · Trujillo, Peru",
      footerReasonPost:
        "You are receiving this email because you subscribed to new articles from the eskala.dev blog.",
      footerReasonConfirm:
        "We sent this email to the address you entered in the eskala.dev subscription form.",
      footerSiteLink: "Website",
      footerBlogLink: "Blog",
      linkFallback: "Button not working? Copy and paste this URL into your browser:",
      newPostLabel: "New article",
      readPostButton: "Read article",
      unsubscribeLink: "Stop receiving these emails",
    },
    confirm: {
      title: "Confirm subscription",
      body: "One last step: confirm that you want to receive new articles.",
      button: "Confirm subscription",
      doneTitle: "Subscription confirmed",
      doneBody: "Done. I will write to you when I publish something new.",
      invalidTitle: "Invalid link",
      invalidBody:
        "This link does not exist or is no longer valid. You can subscribe again from the blog.",
    },
    unsubscribe: {
      title: "Unsubscribe",
      body: "Confirm that you no longer want to receive blog emails.",
      button: "Unsubscribe",
      doneTitle: "You are unsubscribed",
      doneBody:
        "You will not receive more emails. You can subscribe again whenever you like.",
      invalidTitle: "Invalid link",
      invalidBody:
        "This link does not exist or is no longer valid. If you keep receiving emails, write to me and I will sort it out.",
    },
  },

  notFound: {
    title: "Page not found",
    body: "The route you are looking for does not exist or was renamed.",
    cta: "Back home",
  },

  commandPalette: {
    label: "Command palette",
    placeholder: "Search articles, guides, projects, or actions...",
    empty: "No results match that search.",
    close: "Close",
    hintNavigate: "navigate",
    hintSelect: "open",
    hintClose: "close",
    groups: {
      actions: "Quick actions",
      navigation: "Navigation",
      resources: "Interactive guides",
      blog: "Articles",
      projects: "Projects & experience",
    },
    actions: {
      toggleTheme: "Toggle theme (Light / Dark)",
      switchLocale: "Switch language to Español",
      whatsapp: "Message on WhatsApp",
      copyEmail: "Copy contact email",
      emailCopied: "Email copied",
    },
  },
} as const satisfies Dictionary;

export default en;
