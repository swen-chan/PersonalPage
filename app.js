const siteRootUrl = new URL(".", document.currentScript?.src ?? document.baseURI);
const siteAssetUrl = (relativePath) => new URL(relativePath, siteRootUrl).href;

const profile = {
  name: "Swen Chan",
  availability: {
    en: "Remote & international",
    zh: "远程与国际机会",
  },
  email: "hi@swenchan.me",
  links: {
    linkedin: "https://www.linkedin.com/in/swenchan",
    github: "https://github.com/swen-chan",
    telegram: "https://t.me/redemptionandy",
    x: "https://x.com/SwenChan",
    xiangjiAward:
      "https://x.com/SwenChan/status/2127302414114177381?a=lmG_EmDxRGYl27eezCM&s=20",
    fundesciWebsite: "https://fundesci.com",
    fundesciGithub: "https://github.com/Fundesci",
    fundesciX: "https://x.com/Fundesci",
    dealAgentX: "https://x.com/DealAgentX",
    dealAgentDemo: "https://youtu.be/gT6-i7709qg?si=DhPN-qFMMHsZE-E1",
    dealAgentAward: "https://x.com/SwenChan/status/2046253680199098439?s=20",
    puffPrototype:
      "https://aicamp1-d6g1f3rcgd07aff06-1450652232.tcloudbaseapp.com/puff/",
    traderTrainerWebsiteEn: "https://tradertrain.vercel.app/en",
    traderTrainerWebsiteZh: "https://tradertrain.vercel.app/zh",
    traderTrainerGithub: "https://github.com/swen-chan/trader-trainer",
  },
};

const inquiryMailto =
  `mailto:${profile.email}?subject=${encodeURIComponent("Introduction / Collaboration Inquiry")}`;

const copy = {
  en: {
    pageTitle: "Swen Chan | Problem Solver · AI, Web3 & Real-World Systems",
    metaDescription:
      "Swen Chan is a problem solver and pragmatic optimist architecting products and systems across AI, Web3, and the real world, grounded in computer science, finance, and financial management.",
    navigationLabel: "Primary navigation",
    languageLabel: "Language switch",
    railLabel: "Page sections",
    rail: {
      overview: "Overview",
      work: "Work",
      experience: "Experience",
      contact: "Contact",
    },
    scrollCue: "Scroll for selected work",
    nav: {
      work: "Work",
      communications: "Communications",
      experience: "Experience",
      contact: "Contact",
    },
    heroKicker: "Problem Solver · Pragmatic Optimist",
    heroTitle: "Architecting products and systems across AI, Web3, and the real world.",
    heroIntro:
      "Grounded in computer science, finance, and financial management—moving end-to-end from problem framing and system architecture to client communication and delivery.",
    availability:
      "Open to remote and international roles in product, technology, and marketing, plus select collaborations",
    primaryCta: "View selected work",
    signalsLabel: "Selected outcomes",
    signalsNavLabel: "Scroll selected outcomes",
    signalsPrevLabel: "Previous outcomes",
    signalsNextLabel: "More outcomes",
    signals: [
      {
        value: "AI × Web3 School",
        label: "Co-Initiator & Teaching Assistant · Global program with 1,000+ participants",
      },
      {
        value: "15 selected",
        label: "Sequoia China AGI Builders, from nearly 2,000 applicants",
      },
      {
        value: "1st Place",
        label: "The Scaling Summit AI Agent Demo Day",
      },
      {
        value: "1st Place",
        label: "2nd Rural Hackathon",
      },
      {
        value: "2nd Place",
        label: "Spark AI Hackathon",
      },
    ],
    workEyebrow: "Selected work",
    workTitle: "Products and programs I have helped move from idea to reality.",
    workIntro:
      "A focused selection across open-source trading tools, ecosystem platforms, DeSci, embedded products, and AI-native commerce.",
    projectNavigationLabel: "Choose a project",
    projects: [
      {
        slug: "trader-trainer",
        title: "Trader Trainer",
        role: "Creator · Dec 2026 - Present",
        description:
          "A free, open-source multi-asset historical market replay and trading simulator covering Bitcoin, spot gold, Nasdaq 100, S&P 500, and China A50—with more markets to come.",
        detail:
          "Zero-lookahead 1m engine · 24 historical campaigns · realistic isolated/cross-margin execution · bilingual terminal · no sign-up",
        featured: true,
        media: {
          poster: siteAssetUrl("assets/projects/trader-trainer.png?v=20261226"),
          alt: "Trader Trainer market selection and BTCUSDT Quick Play",
        },
        actions: [
          { label: "Launch terminal", href: profile.links.traderTrainerWebsiteEn, icon: "website" },
          { label: "View source", href: profile.links.traderTrainerGithub, icon: "github" },
        ],
      },
      {
        slug: "xiangji",
        title: "Xiangji",
        role: "Founder · Nov 2026 - Present",
        description:
          "A map-based online exhibition and community discovery platform connecting 30 official Rural Construction DAO nodes with local merchants, stories, and storefronts.",
        detail:
          "1st Place at the 2nd Rural Hackathon; features interactive node-merchant mapping, QR onboarding and poster cards, dual OAuth 2.0 identity binding, and community feed sharing.",
        media: {
          poster: siteAssetUrl("assets/projects/xiangji.jpg?v=20261212"),
          alt: "Xiangji nationwide node and local merchant exhibition map",
        },
        actions: [
          { label: "Award record", href: profile.links.xiangjiAward, icon: "x" },
          { label: "Live site", icon: "website", soon: "Coming soon" },
          { label: "GitHub", icon: "github", soon: "Coming soon" },
        ],
      },
      {
        slug: "fundesci",
        title: "FunDeSci",
        role: "Tech Lead · Sep 2026 - Present",
        description:
          "A decentralized science (DeSci) fundraising and community platform backed by DeSci Asia, connecting scientific research projects with global supporters.",
        detail:
          "React / Node.js (Express) · MongoDB · ENS wallet UX & safe profile-prefill flows · donation approval signer fixes",
        media: {
          poster: siteAssetUrl("assets/projects/fundesci.jpg?v=20261212"),
          alt: "FunDeSci decentralized science fundraising platform homepage",
        },
        actions: [
          { label: "Website", href: profile.links.fundesciWebsite, icon: "website" },
          { label: "GitHub", href: profile.links.fundesciGithub, icon: "github" },
          { label: "Project on X", href: profile.links.fundesciX, icon: "x" },
        ],
      },
      {
        slug: "puff",
        title: "Puff",
        role: "Software & Embedded Systems Lead · Jul 2026 - Present",
        description:
          "A multisensory desktop companion integrating visual expression, motion, sound, scent, and sensor-based interactions.",
        detail:
          "ESP32 control logic · BLE · sensors · actuators · interaction state machines",
        media: {
          poster: siteAssetUrl("assets/puff/puff-card.jpg?v=20260912b"),
          video: siteAssetUrl("assets/puff/puff-preview.mp4?v=20260912"),
          start: 5.5,
          alt: "Puff multisensory desktop companion in use",
        },
        actions: [
          { label: "Interactive prototype", href: profile.links.puffPrototype, icon: "website" },
        ],
      },
      {
        slug: "deal-agent",
        title: "Deal Agent",
        role: "Founder · Mar 2026 - Present",
        description:
          "An AI-native commerce and operations product for hospitality, connecting inventory workflows with programmable payments.",
        detail:
          "1st Place at The Scaling Summit AI Agent Demo Day; selected for Sequoia China’s inaugural AGI Builders program as one of 15 from nearly 2,000 global applicants.",
        media: {
          poster: siteAssetUrl("assets/projects/deal-agent.jpg?v=20260912b"),
          alt: "Deal Agent conversational hotel booking demo",
        },
        actions: [
          { label: "Project on X", href: profile.links.dealAgentX, icon: "x" },
          { label: "Demo video", href: profile.links.dealAgentDemo, icon: "video" },
          { label: "Award record", href: profile.links.dealAgentAward, icon: "x" },
        ],
      },
    ],
    experienceEyebrow: "Experience",
    experienceTitle: "Product engineering, developer relations and finance.",
    experienceIntro:
      "I turn recurring developer questions into bilingual guides and share feedback from demos with product teams.",
    experienceNavLabel: "Scroll experience cards",
    experiencePrevLabel: "Previous experience",
    experienceNextLabel: "More experience",
    constellationGroupLabel: "Explore work and experience by domain",
    domainLabels: {
      all: "All",
      fullstack: "Full Stack",
      web3: "Web3",
      finance: "Finance",
      devrel: "DevRel",
    },
    constellationTooltips: {
      fullstack: "View full-stack product and engineering experience",
      web3: "View Web3 & DAO experience",
      devrel: "View developer relations and education experience",
      finance: "View Finance & Macro experience",
    },
    experience: [
      {
        date: "May - Jun 2026",
        organization: "AI × Web3 School",
        role: "Co-Initiator & Teaching Assistant",
        domains: ["devrel", "web3"],
        description:
          "I worked with instructors and mentors to design a bootcamp and hackathon for developers worldwide. Participants kept asking how to connect their apps to a model with an API key. I wrote setup guides in English and Chinese, along with an English guide for new participants.",
        link: { href: "communications/#school", label: "Guides and learner feedback →", stat: "nav.school" },
      },
      {
        date: "Nov 2026 - Present",
        organization: "Xiangji (乡集) · Rural Construction DAO Ecosystem",
        role: "Founder · 1st Place, 2nd Rural Hackathon",
        domains: ["fullstack", "web3"],
        description:
          "Evolved Xiangji from a 1st-place prototype at the 2nd Rural Hackathon into an ecosystem application across 30 official Rural Construction DAO nodes. Built the TypeScript / Hono and Drizzle (PostgreSQL) backend, zero-bundle Leaflet map frontend, and Aliyun OSS media pipeline, shipping dual OAuth 2.0 (PKCE) identity binding with automatic merchant claiming, community deep-link sharing, and a CLI batch importer for pilot-node onboarding.",
      },
      {
        date: "Sep 2026 - Present",
        organization: "FunDeSci / DeSci Asia",
        role: "Technical Lead · Core contributor since Jul 2026",
        domains: ["fullstack", "web3"],
        description:
          "Maintain the React / Node.js (Express) platform, triage user issues, refine frontend UX, and support MongoDB-backed operations. Shipped tested ENS wallet-display and safe profile-prefill flows in merged PRs #2-4, and fixed a wallet-signer mismatch in donation approval checks.",
      },
      {
        date: "Jun - Aug 2026",
        organization: "Virtuals / EconomyOS",
        role: "Ecosystem Business Development, China",
        domains: ["ai", "web3", "devrel"],
        description:
          "Sought partners for EconomyOS in China, contacting 50+ startup teams and developers as well as around five communities. Tailored demos to each team’s needs and coordinated follow-up. Tracked market trends and competitors, reported on leads, and shared recurring developer requests with the product and ecosystem teams.",
      },
      {
        date: "Jul 2026",
        organization: "Youth AI Camp · Hefei",
        role: "Program Lead & Lead Instructor",
        domains: ["ai", "devrel"],
        description:
          "I taught seven students aged 9–14 at a five-day AI camp I designed in Hefei. Local entrepreneurs judged the closing hackathon. One student built more than ten games and went from playing other people’s games to playing their own. Others showcased mini apps and promotional videos that won praise from every judge.",
      },
      {
        date: "2020 - Present",
        organization: "Swen View",
        role: "Independent Writer & Community Builder",
        domains: ["finance"],
        description:
          "I write about economics, public policy and social change on WeChat. I also ran paid reader communities on ZSXQ and WeChat, answered reader questions and managed commercial partnerships.",
      },
      {
        date: "3 Years",
        organization: "Tertiary Grade-A Hospital",
        role: "Finance Lead",
        domains: ["finance"],
        description:
          "Managed end-to-end annual budgeting, final accounts, financial data analysis, and executive reporting for an annual budget exceeding RMB 600M. Contributed to major institutional evaluations and led the team on a RMB 140M contract procurement project.",
      },
    ],
    contactEyebrow: "Contact",
    contactTitle:
      "If my background fits what you are building, send me a concise note.",
    contactIntro:
      "I’m open to remote and international roles in product, technology, and marketing. I also welcome conversations about project collaborations and ecosystem work.",
    contactNote: "Resume available on request.",
    footerAvailability: profile.availability.en,
    quickLinks: [
      { label: "LinkedIn", href: profile.links.linkedin, icon: "linkedin" },
      { label: "GitHub", href: profile.links.github, icon: "github" },
      { label: "Telegram", href: profile.links.telegram, icon: "telegram" },
      { label: "X", href: profile.links.x, icon: "x" },
      { label: "Email", href: inquiryMailto, icon: "email" },
    ],
    contactActions: [
      {
        label: "Email",
        sublabel: profile.email,
        href: inquiryMailto,
        icon: "email",
        primary: true,
      },
      { label: "LinkedIn", href: profile.links.linkedin, icon: "linkedin" },
      { label: "GitHub", href: profile.links.github, icon: "github" },
      { label: "Telegram", href: profile.links.telegram, icon: "telegram" },
      { label: "X", href: profile.links.x, icon: "x" },
    ],
  },
  zh: {
    pageTitle: "Swen Chan | 问题解决者 · AI、Web3 与现实世界系统",
    metaDescription:
      "Swen Chan 是问题解决者与务实的实干乐观主义者，横跨 AI、Web3 与现实世界构建产品与系统，兼具计算机、金融与财务管理背景。",
    navigationLabel: "主导航",
    languageLabel: "语言切换",
    railLabel: "页面分区导航",
    rail: {
      overview: "概览",
      work: "项目",
      experience: "经历",
      contact: "联系",
    },
    scrollCue: "下滑查看代表项目",
    nav: {
      work: "项目",
      communications: "产品传播",
      experience: "经历",
      contact: "联系",
    },
    heroKicker: "问题解决者 · 务实的实干乐观主义者",
    heroTitle: "横跨 AI、Web3 与现实世界，构建产品与系统。",
    heroIntro:
      "兼具计算机、金融与财务管理背景，覆盖从问题定义、系统构建到客户沟通与项目交付的全流程。",
    availability: "关注产品、技术和市场方向的远程与国际岗位，也欢迎项目合作",
    primaryCta: "查看代表项目",
    signalsLabel: "代表成果",
    signalsNavLabel: "左右滑动查看更多代表成果",
    signalsPrevLabel: "查看前序成果",
    signalsNextLabel: "查看更多成果",
    signals: [
      {
        value: "AI × Web3 School",
        label: "联合发起人兼助教 · 面向全球开发者，1,000+ 人参与",
      },
      { value: "入选 15 人", label: "红杉中国 AGI Builders，近 2,000 人申请" },
      { value: "第一名", label: "The Scaling Summit AI Agent Demo Day" },
      { value: "一等奖", label: "第二届乡建黑客松" },
      { value: "第二名", label: "Spark AI Hackathon" },
    ],
    workEyebrow: "代表项目",
    workTitle: "把产品和项目从想法推进到真实结果。",
    workIntro:
      "聚焦展示开源交易工具、生态平台、DeSci、嵌入式产品与 AI 原生商业方面的实践。",
    projectNavigationLabel: "选择项目",
    projects: [
      {
        slug: "trader-trainer",
        title: "Trader Trainer",
        role: "创作者 · 2026.12 - 至今",
        description:
          "免费开源的多品种真实历史行情回放与交易模拟器，现已覆盖比特币、现货黄金、纳斯达克 100、标普 500 与富时中国 A50，更多品类持续扩展中。",
        detail:
          "零未来函数 1 分钟引擎 · 24 场历史战役 · 逐仓/全仓实盘式撮合 · 中英双语 · 免注册",
        featured: true,
        media: {
          poster: siteAssetUrl("assets/projects/trader-trainer.png?v=20261226"),
          alt: "Trader Trainer 多品种行情选择与 BTCUSDT 快速训练界面",
        },
        actions: [
          { label: "在线体验", href: profile.links.traderTrainerWebsiteZh, icon: "website" },
          { label: "查看源码", href: profile.links.traderTrainerGithub, icon: "github" },
        ],
      },
      {
        slug: "xiangji",
        title: "乡集",
        role: "Founder · 2026.11 - 至今",
        description:
          "连接全国 30 个乡建 DAO 官方节点与在地商户的地图式线上展览、风物导览与社区交流平台。",
        detail:
          "第二届乡建黑客松一等奖；涵盖全国节点地图导览、商户扫码入驻与展览名片生成、乡建 DAO & Semi 双 OAuth 2.0 数字身份绑定及社区广场联动。",
        media: {
          poster: siteAssetUrl("assets/projects/xiangji.jpg?v=20261212"),
          alt: "乡集全国乡建节点与在地商户线上展览地图界面",
        },
        actions: [
          { label: "获奖记录", href: profile.links.xiangjiAward, icon: "x" },
          { label: "线上站点", icon: "website", soon: "Coming soon" },
          { label: "GitHub", icon: "github", soon: "Coming soon" },
        ],
      },
      {
        slug: "fundesci",
        title: "FunDeSci",
        role: "Tech Lead · 2026.09 - 至今",
        description:
          "由 DeSci Asia 支持的去中心化科学（DeSci）筹资与社区平台，连接科研项目与全球支持者。",
        detail:
          "React / Node.js（Express）· MongoDB · ENS 钱包展示与安全资料预填 · 捐赠授权签名一致性修复",
        media: {
          poster: siteAssetUrl("assets/projects/fundesci.jpg?v=20261212"),
          alt: "FunDeSci 去中心化科学筹资平台首页界面",
        },
        actions: [
          { label: "官网", href: profile.links.fundesciWebsite, icon: "website" },
          { label: "GitHub", href: profile.links.fundesciGithub, icon: "github" },
          { label: "项目 X", href: profile.links.fundesciX, icon: "x" },
        ],
      },
      {
        slug: "puff",
        title: "Puff",
        role: "软件与嵌入式系统负责人 · 2026.07 - 至今",
        description:
          "一款多感官桌面陪伴设备，整合视觉表达、动作、声音、气味和基于传感器的互动。",
        detail: "ESP32 控制逻辑 · BLE · 传感器 · 执行器 · 交互状态机",
        media: {
          poster: siteAssetUrl("assets/puff/puff-card.jpg?v=20260912b"),
          video: siteAssetUrl("assets/puff/puff-preview.mp4?v=20260912"),
          start: 5.5,
          alt: "Puff 多感官桌面陪伴设备使用场景",
        },
        actions: [
          { label: "交互原型", href: profile.links.puffPrototype, icon: "website" },
        ],
      },
      {
        slug: "deal-agent",
        title: "Deal Agent",
        role: "Founder · 2026.03 - 至今",
        description:
          "面向酒店场景的 AI 原生商业与运营产品，连接库存工作流与可编程支付。",
        detail:
          "香港 The Scaling Summit AI Agent Demo Day 第一名；入选红杉中国首期 AGI Builders 项目，为近 2,000 名全球申请者中的 15 人之一。",
        media: {
          poster: siteAssetUrl("assets/projects/deal-agent.jpg?v=20260912b"),
          alt: "Deal Agent 酒店预订对话式产品演示",
        },
        actions: [
          { label: "项目 X", href: profile.links.dealAgentX, icon: "x" },
          { label: "演示视频", href: profile.links.dealAgentDemo, icon: "video" },
          { label: "获奖记录", href: profile.links.dealAgentAward, icon: "x" },
        ],
      },
    ],
    experienceEyebrow: "经历",
    experienceTitle: "产品研发、开发者关系与金融实践。",
    experienceIntro:
      "我把开发者常问的问题写成双语教程，也把演示中收到的反馈带回产品团队。",
    experienceNavLabel: "左右滑动查看经历",
    experiencePrevLabel: "查看前序经历",
    experienceNextLabel: "查看更多经历",
    constellationGroupLabel: "按领域查看项目与经历",
    domainLabels: {
      all: "全部",
      fullstack: "全栈开发",
      web3: "Web3",
      finance: "金融与财务",
      devrel: "开发者关系",
    },
    constellationTooltips: {
      fullstack: "查看全栈开发经历",
      web3: "查看 Web3 与 DAO 相关经历",
      devrel: "查看开发者关系与教育经历",
      finance: "查看金融与财务管理经历",
    },
    experience: [
      {
        date: "2026.05 - 2026.06",
        organization: "AI × Web3 School",
        role: "联合发起人兼助教",
        domains: ["devrel", "web3"],
        description:
          "我与讲师、导师共同设计了面向全球开发者的共学课程和黑客松。不少学员拿到了 API Key，却不清楚如何在应用中接入大模型。我把答疑中反复出现的问题整理成中英文接入教程，还为项目编写了英文入门指南。",
        link: { href: "communications/#school", label: "双语教程与学员反馈 →", stat: "nav.school" },
      },
      {
        date: "2026.11 - 至今",
        organization: "乡集 (Xiangji) · 乡建 DAO 生态",
        role: "Founder · 第二届乡建黑客松一等奖",
        domains: ["fullstack", "web3"],
        description:
          "将《乡集》从第二届乡建黑客松一等奖原型推进为覆盖全国 30 个乡建 DAO 官方节点的生态应用。主导 TypeScript / Hono + Drizzle（PostgreSQL）后端、零打包依赖 Leaflet 地图前端与阿里云 OSS 媒体链路开发，交付双 OAuth 2.0（PKCE）数字身份绑定与主理人自动认领、社区广场深链分享及试点节点收集包一键导入工具。",
      },
      {
        date: "2026.09 - 至今",
        organization: "FunDeSci / DeSci Asia",
        role: "技术负责人 · 2026.07 起任核心贡献者",
        domains: ["fullstack", "web3"],
        description:
          "维护 React / Node.js（Express）平台，处理用户问题、优化前端体验，并支持基于 MongoDB 的业务操作。通过测试交付 ENS 钱包展示与安全的资料预填流程（合并 PR #2-4），并修复捐赠授权检查中的钱包签名者不一致问题。",
      },
      {
        date: "2026.06 - 2026.08",
        organization: "Virtuals / EconomyOS",
        role: "中国区商务拓展（开发者生态）",
        domains: ["ai", "web3", "devrel"],
        description:
          "为 EconomyOS 在中国寻找合作伙伴，接洽了 50 多个创业团队及开发者，并与约 5 个社区交流。根据团队需求演示产品，评估合作机会并协调后续对接。跟踪市场趋势和竞品动态，定期汇报合作进展，向产品和生态团队反馈开发者的共性需求。",
      },
      {
        date: "2026.07",
        organization: "合肥 · 青少年 AI 创作营",
        role: "项目负责人及主讲",
        domains: ["ai", "devrel"],
        description:
          "我在合肥为 7 名 9–14 岁的孩子设计并主讲了为期 5 天的 AI 创作营，邀请当地企业家担任结营黑客松的评委。有个孩子做出了十几个游戏，从玩别人的游戏变成了玩自己的游戏。其他孩子也展示了自己开发的小程序和制作的宣传视频。孩子们的作品赢得了评委的一致好评。",
      },
      {
        date: "2020 年至今",
        organization: "Swen View",
        role: "独立作者与社群主理人",
        domains: ["finance"],
        description:
          "我在微信公众号上写宏观经济、公共政策和社会变迁，也曾在知识星球和微信上运营付费读者社群，负责读者答疑和商业合作。",
      },
      {
        date: "3 年",
        organization: "三甲医院",
        role: "财务负责人",
        domains: ["finance"],
        description:
          "负责年预算额超 6 亿人民币的预决算全过程管理、财务数据分析与报告撰写；参与多个大型项目考察，并带队负责一项 1.4 亿人民币的合同考察项目。",
      },
    ],
    contactEyebrow: "联系",
    contactTitle: "如果我的经历与你正在做的事情契合，欢迎发一段简洁的信息。",
    contactIntro:
      "我对产品、技术和市场方向的远程与国际岗位感兴趣，也愿意参与合适的项目合作和生态建设。",
    contactNote: "如有需要，可以单独索取最新版简历。",
    footerAvailability: profile.availability.zh,
    quickLinks: [
      { label: "LinkedIn", href: profile.links.linkedin, icon: "linkedin" },
      { label: "GitHub", href: profile.links.github, icon: "github" },
      { label: "Telegram", href: profile.links.telegram, icon: "telegram" },
      { label: "X", href: profile.links.x, icon: "x" },
      { label: "邮箱", href: inquiryMailto, icon: "email" },
    ],
    contactActions: [
      {
        label: "邮箱",
        sublabel: profile.email,
        href: inquiryMailto,
        icon: "email",
        primary: true,
      },
      { label: "LinkedIn", href: profile.links.linkedin, icon: "linkedin" },
      { label: "GitHub", href: profile.links.github, icon: "github" },
      { label: "Telegram", href: profile.links.telegram, icon: "telegram" },
      { label: "X", href: profile.links.x, icon: "x" },
    ],
  },
};

const ICONS = {
  linkedin: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5.2 3.8a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4ZM3.3 9.8h3.8V21H3.3V9.8Zm6.1 0H13v1.5h.1c.5-.9 1.7-1.9 3.5-1.9 3.8 0 4.5 2.5 4.5 5.7V21h-3.8v-5.2c0-1.2 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V21H9.5V9.8Z" fill="currentColor"/>
    </svg>`,
  github: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2C6.5 2 2 6.6 2 12.2c0 4.5 2.9 8.3 6.9 9.6.5.1.7-.2.7-.5v-1.9c-2.8.6-3.4-1.2-3.4-1.2-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.6 1 1.6 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.7-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.8-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1 .8-.2 1.7-.3 2.5-.3s1.7.1 2.5.3c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.8 1 1.7 1 2.8 0 3.9-2.4 4.7-4.7 5 .4.3.8 1 .8 2v3c0 .3.2.6.7.5 4-1.3 6.9-5.1 6.9-9.6C22 6.6 17.5 2 12 2Z" fill="currentColor"/>
    </svg>`,
  telegram: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.7 4.3 3.8 10.8c-1.2.5-1.2 1.2-.2 1.5l4.3 1.4 1.7 5.2c.2.7.1 1 .8 1 .5 0 .8-.2 1-.5l2.4-2.3 4.9 3.6c.9.5 1.5.3 1.7-.9l2.9-13.6c.3-1.5-.5-2.1-1.7-1.6Z" fill="currentColor"/>
    </svg>`,
  x: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18.9 3H21l-5.9 6.8L22 21h-5.4l-4.2-5.5L7.6 21H5.5l6.4-7.4L2 3h5.5l3.8 5 4.6-5Z" fill="currentColor"/>
    </svg>`,
  email: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-11Zm2 .2v.3l7 5.1 7-5.1v-.3a.5.5 0 0 0-.5-.5h-13a.5.5 0 0 0-.5.5Zm14 2.8-6.4 4.6a1 1 0 0 1-1.2 0L5 9.5v8a.5.5 0 0 0 .5.5h13a.5.5 0 0 0 .5-.5v-8Z" fill="currentColor"/>
    </svg>`,
  website: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9"/>
      <path d="M3.6 9h16.8M3.6 15h16.8"/>
      <path d="M12 3a13.5 13.5 0 0 0 0 18 13.5 13.5 0 0 0 0-18Z"/>
    </svg>`,
  video: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19Zm-2 13.1V8.4l6 3.6-6 3.6Z" fill="currentColor"/>
    </svg>`,
};

const byId = (id) => document.getElementById(id);

const elements = {
  brandName: byId("brandName"),
  siteNav: document.querySelector(".site-nav"),
  languageSwitch: document.querySelector(".lang-switch"),
  sectionRail: byId("sectionRail"),
  mobileScreenDots: byId("mobileScreenDots"),
  scrollCueText: byId("scrollCueText"),
  navWork: byId("navWork"),
  navCommunications: byId("navCommunications"),
  navExperience: byId("navExperience"),
  navContact: byId("navContact"),
  heroKicker: byId("heroKicker"),
  heroTitle: byId("heroTitle"),
  heroIntro: byId("heroIntro"),
  availabilityBadge: byId("availabilityBadge"),
  primaryCta: byId("primaryCta"),
  signalStrip: byId("signalStrip"),
  workEyebrow: byId("workEyebrow"),
  workTitle: byId("workTitle"),
  workIntro: byId("workIntro"),
  projectStageNav: byId("projectStageNav"),
  projectGrid: byId("projectGrid"),
  experienceEyebrow: byId("experienceEyebrow"),
  experienceTitle: byId("experienceTitle"),
  experienceIntro: byId("experienceIntro"),
  experienceDomainBar: byId("experienceDomainBar"),
  experienceList: byId("experienceList"),
  heroConstellationStage: byId("heroConstellationStage"),
  contactEyebrow: byId("contactEyebrow"),
  contactTitle: byId("contactTitle"),
  contactIntro: byId("contactIntro"),
  contactActions: byId("contactActions"),
  contactNote: byId("contactNote"),
  quickLinks: byId("quickLinks"),
  footerName: byId("footerName"),
  footerAvailability: byId("footerAvailability"),
};

const languageLinks = document.querySelectorAll("[data-lang-toggle]");

function createIconLink(
  { label, sublabel, href, icon, primary = false },
  className,
  { showLabel = false } = {},
) {
  const link = document.createElement("a");
  link.className = primary ? `${className} contact-link-primary` : className;
  link.dataset.statLink = `contact.${icon}`;
  link.href = href;
  if (href.startsWith("http")) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  link.setAttribute("aria-label", sublabel ? `${label}: ${sublabel}` : label);
  link.setAttribute("title", sublabel ? `${label} (${sublabel})` : label);
  link.insertAdjacentHTML("afterbegin", ICONS[icon] ?? "");

  if (showLabel) {
    const textWrap = document.createElement("span");
    textWrap.className = "contact-link-text";
    const labelNode = document.createElement("span");
    labelNode.textContent = label;
    textWrap.append(labelNode);
    if (sublabel) {
      const subNode = document.createElement("span");
      subNode.className = "contact-link-sub";
      subNode.textContent = sublabel;
      textWrap.append(subNode);
    }
    const arrow = document.createElement("span");
    arrow.className = "contact-link-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    link.append(textWrap, arrow);
  } else {
    const labelNode = document.createElement("span");
    labelNode.className = "sr-only";
    labelNode.textContent = label;
    link.append(labelNode);
  }
  return link;
}

function renderQuickLinks(items) {
  elements.quickLinks.replaceChildren();
  items.forEach((item) => {
    const listItem = document.createElement("li");
    listItem.append(createIconLink(item, "icon-link"));
    elements.quickLinks.append(listItem);
  });
}

function renderSignals(items, content) {
  elements.signalStrip.replaceChildren();
  elements.signalStrip.setAttribute("aria-label", content.signalsLabel);

  const track = document.createElement("div");
  track.className = "signal-track";
  track.tabIndex = 0;
  track.setAttribute("role", "region");
  track.setAttribute("aria-label", content.signalsLabel);

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "signal-item";
    const value = document.createElement("strong");
    value.textContent = item.value;
    const text = document.createElement("span");
    text.textContent = item.label;
    card.append(value, text);
    track.append(card);
  });

  elements.signalStrip.append(track);
  setupSignalStrip(track, content);
}

let signalResizeCleanup = null;
let experienceResizeCleanup = null;

function attachHorizontalCarousel({
  track,
  parent,
  itemSelector,
  navClass = "signal-nav",
  navLabel,
  prevLabel,
  nextLabel,
}) {
  parent.querySelector(`.${navClass}`)?.remove();

  const nav = document.createElement("div");
  nav.className = `signal-nav ${navClass}`;
  nav.setAttribute("aria-label", navLabel);

  const prevBtn = document.createElement("button");
  prevBtn.type = "button";
  prevBtn.className = "signal-nav-btn";
  prevBtn.setAttribute("aria-label", prevLabel);
  prevBtn.textContent = "‹";

  const progress = document.createElement("div");
  progress.className = "signal-progress";
  progress.setAttribute("aria-hidden", "true");
  const thumb = document.createElement("span");
  thumb.className = "signal-progress-thumb";
  progress.append(thumb);

  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.className = "signal-nav-btn";
  nextBtn.setAttribute("aria-label", nextLabel);
  nextBtn.textContent = "›";

  nav.append(prevBtn, progress, nextBtn);
  parent.append(nav);

  const getStepWidth = () => {
    const firstCard = track.querySelector(itemSelector);
    if (!firstCard) return track.clientWidth / 4;
    const styles = window.getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || "0") || 0;
    return firstCard.getBoundingClientRect().width + gap;
  };

  const updateControls = () => {
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const hasOverflow = maxScroll > 4;
    parent.classList.toggle("is-scrollable", hasOverflow);
    nav.hidden = !hasOverflow;
    if (!hasOverflow) return;

    const current = Math.min(maxScroll, Math.max(0, track.scrollLeft));
    prevBtn.disabled = current <= 4;
    nextBtn.disabled = current >= maxScroll - 4;
    parent.classList.toggle("has-more-left", current > 4);
    parent.classList.toggle("has-more-right", current < maxScroll - 4);

    const visibleRatio = Math.max(0.2, Math.min(1, track.clientWidth / track.scrollWidth));
    const progressRatio = maxScroll > 0 ? current / maxScroll : 0;
    const thumbWidthPercent = visibleRatio * 100;
    const thumbOffsetPercent = progressRatio * (100 - thumbWidthPercent);
    thumb.style.width = `${thumbWidthPercent}%`;
    thumb.style.left = `${thumbOffsetPercent}%`;
  };

  const scrollByCards = (direction) => {
    const step = getStepWidth();
    track.scrollBy({
      left: direction * step,
      behavior: reducedMotionQuery.matches ? "auto" : "smooth",
    });
  };

  prevBtn.addEventListener("click", () => scrollByCards(-1));
  nextBtn.addEventListener("click", () => scrollByCards(1));
  track.addEventListener("scroll", updateControls, { passive: true });
  track.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollByCards(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollByCards(-1);
    }
  });

  let isDragging = false;
  let dragMoved = false;
  let startX = 0;
  let startScrollLeft = 0;
  let snapCleanupTimer = null;

  const onPointerDown = (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    if (!parent.classList.contains("is-scrollable")) return;
    window.clearTimeout(snapCleanupTimer);
    track.classList.remove("is-snapping");
    isDragging = true;
    dragMoved = false;
    startX = event.clientX;
    startScrollLeft = track.scrollLeft;
  };

  const onPointerMove = (event) => {
    if (!isDragging) return;
    const deltaX = event.clientX - startX;
    if (!dragMoved && Math.abs(deltaX) > 4) {
      dragMoved = true;
      track.classList.add("is-dragging");
      track.setPointerCapture?.(event.pointerId);
    }
    if (dragMoved) {
      event.preventDefault();
      track.scrollLeft = startScrollLeft - deltaX;
    }
  };

  const finishDrag = (event) => {
    if (!isDragging) return;
    isDragging = false;
    track.classList.remove("is-dragging");
    if (dragMoved && event?.pointerId !== undefined) {
      track.releasePointerCapture?.(event.pointerId);
    }
    if (dragMoved) {
      const step = getStepWidth();
      if (step > 0) {
        const targetLeft = Math.round(track.scrollLeft / step) * step;
        track.classList.add("is-snapping");
        track.scrollTo({
          left: targetLeft,
          behavior: reducedMotionQuery.matches ? "auto" : "smooth",
        });
        snapCleanupTimer = window.setTimeout(() => {
          track.classList.remove("is-snapping");
        }, 280);
      }
    }
  };

  track.addEventListener("pointerdown", onPointerDown);
  track.addEventListener("pointermove", onPointerMove);
  track.addEventListener("pointerup", finishDrag);
  track.addEventListener("pointercancel", finishDrag);
  window.addEventListener("resize", updateControls);
  window.requestAnimationFrame(updateControls);

  return () => {
    window.clearTimeout(snapCleanupTimer);
    track.removeEventListener("scroll", updateControls);
    track.removeEventListener("pointerdown", onPointerDown);
    track.removeEventListener("pointermove", onPointerMove);
    track.removeEventListener("pointerup", finishDrag);
    track.removeEventListener("pointercancel", finishDrag);
    window.removeEventListener("resize", updateControls);
    nav.remove();
  };
}

function setupSignalStrip(track, content) {
  signalResizeCleanup?.();
  signalResizeCleanup = attachHorizontalCarousel({
    track,
    parent: elements.signalStrip,
    itemSelector: ".signal-item",
    navClass: "signal-strip-nav",
    navLabel: content.signalsNavLabel,
    prevLabel: content.signalsPrevLabel,
    nextLabel: content.signalsNextLabel,
  });
}

function createProjectAction({ label, href, icon, soon }) {
  if (soon) {
    const badge = document.createElement("span");
    badge.className = "project-link project-link-soon";
    badge.tabIndex = 0;
    badge.dataset.tooltip = soon;
    badge.setAttribute("title", soon);
    badge.setAttribute("aria-label", `${label} — ${soon}`);
    if (icon && ICONS[icon]) {
      badge.classList.add("project-link-with-icon");
      badge.insertAdjacentHTML("afterbegin", ICONS[icon]);
      const textNode = document.createElement("span");
      textNode.textContent = label;
      badge.append(textNode);
    } else {
      badge.textContent = label;
    }
    return badge;
  }

  const link = document.createElement("a");
  link.className = "project-link";
  link.dataset.projectLink = icon === "x" && href.includes("/status/") ? "award" : icon;
  if (icon && ICONS[icon]) {
    link.classList.add("project-link-with-icon");
    link.insertAdjacentHTML("afterbegin", ICONS[icon]);
  }
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  const textNode = document.createElement("span");
  textNode.textContent = label;
  link.append(textNode);
  return link;
}

let activeProjectSlug = "trader-trainer";
const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const projectAutoplayDelay = 3500;
const projectManualPauseDuration = 7000;
let projectAutoplayTimer = null;
let projectStageObserver = null;
let projectStageVisible = false;
let projectStageInteracting = false;
let projectManualPauseUntil = 0;

function clearProjectAutoplay() {
  window.clearTimeout(projectAutoplayTimer);
  projectAutoplayTimer = null;
}

function canAutoplayProjects() {
  return (
    projectStageVisible &&
    !projectStageInteracting &&
    !reducedMotionQuery.matches &&
    document.visibilityState === "visible" &&
    elements.projectGrid.querySelectorAll(".project-card").length > 1
  );
}

function scheduleProjectAutoplay(delay = projectAutoplayDelay) {
  clearProjectAutoplay();
  if (!canAutoplayProjects()) return;

  const manualPauseRemaining = Math.max(0, projectManualPauseUntil - Date.now());
  projectAutoplayTimer = window.setTimeout(() => {
    if (!canAutoplayProjects()) return;
    const cards = [...elements.projectGrid.querySelectorAll(".project-card")];
    const activeIndex = cards.findIndex((card) => card.classList.contains("is-active"));
    setActiveProject(cards[(activeIndex + 1) % cards.length]);
    scheduleProjectAutoplay();
  }, Math.max(delay, manualPauseRemaining));
}

function pauseProjectAutoplay(duration = projectManualPauseDuration) {
  projectManualPauseUntil = Date.now() + duration;
  scheduleProjectAutoplay();
}

function stopProjectPreview(card) {
  const video = card.querySelector(".project-media-video");
  if (!video) return;
  card.classList.remove("is-previewing");
  video.pause();
  if (video.readyState > 0) video.currentTime = Number(video.dataset.start || 0);
}

function startProjectPreview(card) {
  if (!finePointerQuery.matches || reducedMotionQuery.matches) return;
  const video = card.querySelector(".project-media-video");
  if (!video) return;

  const playPreview = () => {
    const start = Number(video.dataset.start || 0);
    if (start && Math.abs(video.currentTime - start) > 0.35) {
      video.currentTime = start;
    }

    const playback = video.play();
    if (playback) {
      playback
        .then(() => {
          if (card.matches(":hover")) {
            card.classList.add("is-previewing");
          } else {
            video.pause();
          }
        })
        .catch(() => card.classList.remove("is-previewing"));
    }
  };

  if (!video.src) {
    video.src = video.dataset.src;
    video.load();
  }

  if (video.readyState >= 1) {
    playPreview();
  } else {
    video.addEventListener("loadedmetadata", playPreview, { once: true });
  }
}

function setActiveProject(card, { userInitiated = false } = {}) {
  if (!card) return;
  activeProjectSlug = card.dataset.project;
  elements.projectGrid.querySelectorAll(".project-card").forEach((projectCard) => {
    const isActive = projectCard === card;
    projectCard.classList.toggle("is-active", isActive);
    projectCard.setAttribute("aria-expanded", String(isActive));
    projectCard
      .querySelector(".project-card-content")
      ?.setAttribute("aria-hidden", String(!isActive));
    if (!isActive) stopProjectPreview(projectCard);
  });

  elements.projectStageNav.querySelectorAll(".project-nav-dot").forEach((button) => {
    const isActive = button.dataset.projectTarget === activeProjectSlug;
    button.classList.toggle("is-active", isActive);
    if (isActive) {
      button.setAttribute("aria-current", "true");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  if (userInitiated) pauseProjectAutoplay();
  document.dispatchEvent(new CustomEvent("projectchange", {
    detail: { slug: activeProjectSlug, userInitiated },
  }));
}

function setupProjectStage() {
  clearProjectAutoplay();
  projectStageObserver?.disconnect();
  projectStageVisible = false;
  projectStageInteracting = false;
  const cards = [...elements.projectGrid.querySelectorAll(".project-card")];
  const initialCard =
    cards.find((card) => card.dataset.project === activeProjectSlug) ?? cards[0];
  if (initialCard) setActiveProject(initialCard);

  cards.forEach((card) => {
    card.addEventListener("pointerenter", () => {
      if (!finePointerQuery.matches) return;
      setActiveProject(card);
      startProjectPreview(card);
    });

    card.addEventListener("pointerleave", () => stopProjectPreview(card));
    card.addEventListener("focusin", () => setActiveProject(card));
    card.addEventListener("click", (event) => {
      if (event.target.closest("a, .project-link-soon")) return;
      setActiveProject(card, { userInitiated: true });
    });
    card.addEventListener("keydown", (event) => {
      if (event.target !== card || !["Enter", " "].includes(event.key)) return;
      event.preventDefault();
      setActiveProject(card, { userInitiated: true });
    });
  });

  const stageElements = [elements.projectGrid, elements.projectStageNav];
  stageElements.forEach((element) => {
    element.addEventListener("pointerenter", () => {
      if (!finePointerQuery.matches) return;
      projectStageInteracting = true;
      clearProjectAutoplay();
    });
    element.addEventListener("pointerleave", () => {
      if (!finePointerQuery.matches) return;
      projectStageInteracting = false;
      scheduleProjectAutoplay();
    });
  });

  elements.projectStageNav.querySelectorAll(".project-nav-dot").forEach((button) => {
    button.addEventListener("click", (event) => {
      const card = cards.find(
        (projectCard) => projectCard.dataset.project === button.dataset.projectTarget,
      );
      setActiveProject(card, { userInitiated: true });
      if (event.detail > 0) button.blur();
    });
  });

  let swipeStartX = null;
  elements.projectGrid.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch" || event.target.closest("a")) return;
    swipeStartX = event.clientX;
  });
  elements.projectGrid.addEventListener("pointerup", (event) => {
    if (swipeStartX === null || event.pointerType !== "touch") return;
    const distance = event.clientX - swipeStartX;
    swipeStartX = null;
    if (Math.abs(distance) < 48) return;
    const activeIndex = cards.findIndex((card) => card.classList.contains("is-active"));
    const direction = distance < 0 ? 1 : -1;
    const nextIndex = (activeIndex + direction + cards.length) % cards.length;
    setActiveProject(cards[nextIndex], { userInitiated: true });
  });

  const workSection = elements.projectGrid.closest("#work");
  if ("IntersectionObserver" in window && workSection) {
    projectStageObserver = new IntersectionObserver(
      ([entry]) => {
        projectStageVisible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
        if (projectStageVisible) scheduleProjectAutoplay();
        else clearProjectAutoplay();
      },
      { threshold: [0, 0.35, 0.7] },
    );
    projectStageObserver.observe(workSection);
  } else {
    projectStageVisible = true;
    scheduleProjectAutoplay();
  }
}

function renderProjectNavigation(items, label) {
  elements.projectStageNav.replaceChildren();
  elements.projectStageNav.setAttribute("aria-label", label);
  items.forEach((item, index) => {
    const button = document.createElement("button");
    button.className = "project-nav-dot";
    button.type = "button";
    button.dataset.projectTarget = item.slug;
    button.setAttribute("aria-label", `${String(index + 1).padStart(2, "0")} · ${item.title}`);
    const hiddenLabel = document.createElement("span");
    hiddenLabel.className = "sr-only";
    hiddenLabel.textContent = item.title;
    button.append(hiddenLabel);
    elements.projectStageNav.append(button);
  });
}

function renderProjects(items, navigationLabel) {
  renderProjectNavigation(items, navigationLabel);
  elements.projectGrid.replaceChildren();
  items.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "project-card";
    if (item.featured) card.classList.add("project-card-featured");
    card.dataset.project = item.slug;
    card.tabIndex = 0;
    card.setAttribute("aria-label", `${item.title}. ${item.role}`);

    if (item.media) {
      const media = document.createElement("figure");
      media.className = "project-media";
      const image = document.createElement("img");
      image.src = item.media.poster;
      image.alt = item.media.alt;
      image.loading = "lazy";
      image.decoding = "async";
      media.append(image);
      if (item.media.video) {
        const video = document.createElement("video");
        video.className = "project-media-video";
        video.dataset.src = item.media.video;
        video.dataset.start = String(item.media.start || 0);
        video.poster = item.media.poster;
        video.preload = "none";
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute("aria-hidden", "true");
        media.append(video);
      }
      card.append(media);
    } else {
      const graphic = document.createElement("div");
      graphic.className = "project-graphic";
      graphic.setAttribute("aria-hidden", "true");
      const mark = document.createElement("span");
      mark.textContent = item.title;
      graphic.append(mark);
      card.append(graphic);
    }

    const leftDoor = document.createElement("span");
    leftDoor.className = "project-door project-door-left";
    leftDoor.setAttribute("aria-hidden", "true");
    const rightDoor = document.createElement("span");
    rightDoor.className = "project-door project-door-right";
    rightDoor.setAttribute("aria-hidden", "true");

    const shell = document.createElement("div");
    shell.className = "project-card-shell";
    const meta = document.createElement("div");
    meta.className = "project-card-meta";
    const number = document.createElement("span");
    number.className = "project-number";
    number.textContent = String(index + 1).padStart(2, "0");

    const role = document.createElement("p");
    role.className = "project-role";
    role.textContent = item.role;
    const title = document.createElement("h3");
    title.textContent = item.title;
    const content = document.createElement("div");
    content.className = "project-card-content";
    const description = document.createElement("p");
    description.textContent = item.description;
    const detail = document.createElement("p");
    detail.className = "project-detail";
    detail.textContent = item.detail;
    meta.append(number, role);
    content.append(description, detail);

    if (item.actions?.length) {
      const actions = document.createElement("div");
      actions.className = "project-actions";
      item.actions.forEach((action) => actions.append(createProjectAction(action)));
      content.append(actions);
    }
    shell.append(meta, title, content);
    card.append(leftDoor, rightDoor, shell);
    elements.projectGrid.append(card);
  });
  setupProjectStage();
}

let activeExperienceDomain = null;
let currentLanguage = "en";

function renderExperienceDomainBar(content) {
  const bar = elements.experienceDomainBar;
  if (!bar) return;
  bar.replaceChildren();

  if (!activeExperienceDomain) {
    bar.hidden = true;
    return;
  }

  bar.hidden = false;
  const order = ["all", "fullstack", "web3", "devrel", "finance"];
  order.forEach((key) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "domain-chip";
    button.dataset.domain = key;
    if (key === activeExperienceDomain) {
      button.classList.add("is-active");
      button.setAttribute("aria-pressed", "true");
    } else {
      button.setAttribute("aria-pressed", "false");
    }
    if (key === "devrel") button.dataset.statLink = "nav.experience";
    button.textContent = content.domainLabels[key];
    button.addEventListener("click", () => {
      if (key === "all") {
        applyExperienceDomain(null);
      } else {
        applyExperienceDomain(key, { scrollToMatch: true });
      }
    });
    bar.append(button);
  });
}

function applyExperienceDomain(domain, { scrollToMatch = false } = {}) {
  activeExperienceDomain = domain;
  const items = [...elements.experienceList.querySelectorAll(".timeline-item")];
  let firstMatch = null;

  items.forEach((item) => {
    const domains = (item.dataset.domains || "").split(",").filter(Boolean);
    const isMatch = !domain || domains.includes(domain);
    item.classList.toggle("is-domain-match", Boolean(domain) && isMatch);
    item.classList.toggle("is-domain-dim", Boolean(domain) && !isMatch);
    if (isMatch && !firstMatch) firstMatch = item;
  });

  renderExperienceDomainBar(copy[currentLanguage]);

  if (scrollToMatch && firstMatch && elements.experienceList.scrollWidth > elements.experienceList.clientWidth + 6) {
    elements.experienceList.scrollTo({
      left: firstMatch.offsetLeft,
      behavior: reducedMotionQuery.matches ? "auto" : "smooth",
    });
  }
}

function navigateToDomain(domain) {
  const behavior = reducedMotionQuery.matches ? "auto" : "smooth";

  applyExperienceDomain(domain, { scrollToMatch: true });
  byId("experience")?.scrollIntoView({ behavior, block: "start" });
}

function renderExperience(items, content) {
  elements.experienceList.replaceChildren();
  items.forEach((item, index) => {
    const row = document.createElement("article");
    row.className =
      index < 3 ? "timeline-item timeline-item-featured" : "timeline-item";
    row.dataset.domains = (item.domains || []).join(",");
    const head = document.createElement("div");
    head.className = "timeline-head";
    const organization = document.createElement("p");
    organization.className = "timeline-org";
    organization.textContent = item.organization;
    const date = document.createElement("p");
    date.className = "timeline-date";
    date.textContent = item.date;
    head.append(organization, date);

    const title = document.createElement("h3");
    title.textContent = item.role;
    const description = document.createElement("p");
    description.className = "timeline-desc";
    description.textContent = item.description;
    row.append(head, title, description);
    if (item.link) {
      const link = document.createElement("a");
      link.className = "timeline-link";
      link.href = item.link.href;
      link.textContent = item.link.label;
      link.dataset.statLink = item.link.stat;
      row.append(link);
    }
    elements.experienceList.append(row);
  });

  applyExperienceDomain(activeExperienceDomain);

  experienceResizeCleanup?.();
  if (elements.experienceList.parentElement) {
    experienceResizeCleanup = attachHorizontalCarousel({
      track: elements.experienceList,
      parent: elements.experienceList.parentElement,
      itemSelector: ".timeline-item",
      navClass: "experience-strip-nav",
      navLabel: content.experienceNavLabel,
      prevLabel: content.experiencePrevLabel,
      nextLabel: content.experienceNextLabel,
    });
  }
}

function updateMetadata(content) {
  document.title = content.pageTitle;
  const description = document.querySelector('meta[name="description"]');
  const ogTitle = document.querySelector('meta[property="og:title"]');
  const ogDescription = document.querySelector('meta[property="og:description"]');
  const twitterTitle = document.querySelector('meta[name="twitter:title"]');
  const twitterDescription = document.querySelector('meta[name="twitter:description"]');
  if (description) description.content = content.metaDescription;
  if (ogTitle) ogTitle.content = content.pageTitle;
  if (ogDescription) ogDescription.content = content.metaDescription;
  if (twitterTitle) twitterTitle.content = content.pageTitle;
  if (twitterDescription) twitterDescription.content = content.metaDescription;
}

function renderLanguage(lang) {
  currentLanguage = lang;
  const content = copy[lang];
  document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
  updateMetadata(content);

  if (elements.heroConstellationStage) {
    const nodesGroup = elements.heroConstellationStage.querySelector(".constellation-nodes");
    nodesGroup?.setAttribute("aria-label", content.constellationGroupLabel);
    elements.heroConstellationStage.querySelectorAll(".constellation-btn").forEach((btn) => {
      const domain = btn.dataset.domain;
      const label = btn.querySelector(".constellation-btn-label");
      if (label) {
        const name = content.domainLabels[domain];
        label.textContent = lang === "en" ? name.toUpperCase() : name;
      }
      const tip = content.constellationTooltips?.[domain];
      if (tip) {
        btn.setAttribute("aria-label", tip);
        btn.setAttribute("title", tip);
      }
    });
  }

  elements.brandName.textContent = profile.name;
  elements.siteNav.setAttribute("aria-label", content.navigationLabel);
  elements.languageSwitch.setAttribute("aria-label", content.languageLabel);
  [elements.sectionRail, elements.mobileScreenDots].forEach((navGroup) => {
    if (!navGroup) return;
    navGroup.setAttribute("aria-label", content.railLabel);
    navGroup.querySelectorAll("[data-rail-target]").forEach((dot, idx) => {
      const key = dot.dataset.railTarget;
      const labelText = content.rail[key] ?? key;
      const labelSpan = dot.querySelector(".rail-label");
      if (labelSpan) labelSpan.textContent = labelText;
      dot.setAttribute("aria-label", `${String(idx + 1).padStart(2, "0")} · ${labelText}`);
    });
  });
  if (elements.scrollCueText) {
    elements.scrollCueText.textContent = content.scrollCue;
  }
  elements.navWork.textContent = content.nav.work;
  elements.navCommunications.textContent = content.nav.communications;
  elements.navExperience.textContent = content.nav.experience;
  elements.navContact.textContent = content.nav.contact;
  elements.heroKicker.textContent = content.heroKicker;
  elements.heroTitle.textContent = content.heroTitle;
  elements.heroIntro.textContent = content.heroIntro;
  elements.availabilityBadge.textContent = content.availability;
  elements.primaryCta.textContent = content.primaryCta;
  elements.primaryCta.href = "#work";

  elements.workEyebrow.textContent = content.workEyebrow;
  elements.workTitle.textContent = content.workTitle;
  elements.workIntro.textContent = content.workIntro;
  elements.experienceEyebrow.textContent = content.experienceEyebrow;
  elements.experienceTitle.textContent = content.experienceTitle;
  elements.experienceIntro.textContent = content.experienceIntro;
  elements.contactEyebrow.textContent = content.contactEyebrow;
  elements.contactTitle.textContent = content.contactTitle;
  elements.contactIntro.textContent = content.contactIntro;
  elements.contactNote.textContent = content.contactNote;
  elements.footerName.textContent = profile.name;
  elements.footerAvailability.textContent = content.footerAvailability;

  renderQuickLinks(content.quickLinks);
  renderSignals(content.signals, content);
  renderProjects(content.projects, content.projectNavigationLabel);
  renderExperience(content.experience, content);

  elements.contactActions.replaceChildren();
  content.contactActions.forEach((action) => {
    elements.contactActions.append(
      createIconLink(action, "contact-link contact-link-labeled", { showLabel: true }),
    );
  });

  languageLinks.forEach((link) => {
    const isActive = link.dataset.langToggle === lang;
    link.classList.toggle("is-active", isActive);
    if (isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") scheduleProjectAutoplay();
  else clearProjectAutoplay();
});

reducedMotionQuery.addEventListener?.("change", () => {
  if (reducedMotionQuery.matches) clearProjectAutoplay();
  else scheduleProjectAutoplay();
});

const initialLanguage = document.documentElement.lang.toLowerCase().startsWith("zh")
  ? "zh"
  : "en";

renderLanguage(initialLanguage);

function setupSnapDeck() {
  const screens = [...document.querySelectorAll(".snap-screen[data-screen]")];
  if (!screens.length) return;

  const railDots = [...document.querySelectorAll("[data-rail-target]")];
  const navMap = new Map([
    ["work", elements.navWork],
    ["experience", elements.navExperience],
    ["contact", elements.navContact],
  ]);

  let activeScreenId = screens[0].dataset.screen;

  const setActiveScreen = (screenId) => {
    if (!screenId) return;
    activeScreenId = screenId;

    screens.forEach((screen) => {
      const isCurrent = screen.dataset.screen === screenId;
      screen.classList.toggle("is-active-screen", isCurrent);
      if (isCurrent) screen.classList.add("is-inview");
    });

    railDots.forEach((dot) => {
      const isCurrent = dot.dataset.railTarget === screenId;
      dot.classList.toggle("is-active", isCurrent);
      if (isCurrent) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });

    for (const [key, navLink] of navMap) {
      if (!navLink) continue;
      const isCurrent = key === screenId;
      navLink.classList.toggle("is-active", isCurrent);
      if (isCurrent) navLink.setAttribute("aria-current", "location");
      else navLink.removeAttribute("aria-current");
    }
  };

  setActiveScreen(activeScreenId);

  if ("IntersectionObserver" in window) {
    const ratios = new Map(screens.map((s) => [s.dataset.screen, 0]));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.dataset.screen, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let bestId = activeScreenId;
        let bestRatio = 0;
        for (const [id, ratio] of ratios) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (bestRatio >= 0.25) setActiveScreen(bestId);
      },
      { threshold: [0.15, 0.35, 0.55, 0.75] },
    );
    screens.forEach((screen) => observer.observe(screen));
  }

  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const tag = document.activeElement?.tagName;
    if (tag && ["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;

    const forward = ["PageDown"].includes(event.key) || (event.key === "ArrowDown" && !document.activeElement?.closest(".signal-track, .timeline"));
    const backward = ["PageUp"].includes(event.key) || (event.key === "ArrowUp" && !document.activeElement?.closest(".signal-track, .timeline"));
    if (!forward && !backward) return;

    const currentIndex = screens.findIndex((s) => s.dataset.screen === activeScreenId);
    const nextIndex = currentIndex + (forward ? 1 : -1);
    if (nextIndex < 0 || nextIndex >= screens.length) return;

    event.preventDefault();
    screens[nextIndex].scrollIntoView({
      behavior: reducedMotionQuery.matches ? "auto" : "smooth",
      block: "start",
    });
  });
}

setupSnapDeck();

function setupHeroConstellation() {
  const stage = elements.heroConstellationStage;
  if (!stage) return;

  const buttons = [...stage.querySelectorAll(".constellation-btn[data-domain]")];
  const dots = new Map(
    [...stage.querySelectorAll(".constellation-dot-group[data-dot]")].map((el) => [
      el.dataset.dot,
      el,
    ]),
  );
  const links = [...stage.querySelectorAll(".constellation-arc[data-link]")].map((el) => ({
    el,
    pair: el.dataset.link.split("-"),
    isCross: el.classList.contains("constellation-arc-cross"),
  }));

  if (!buttons.length) return;

  const center = 220;
  const size = 440;
  const nodeConfigs = [
    {
      key: "fullstack",
      baseAngle: -Math.PI * 0.75,
      baseRadius: 150,
      radialAmp: 14,
      radialFreq: 0.56,
      swayAmp: 0.11,
      swayFreq: 0.42,
      phase: 0.2,
    },
    {
      key: "web3",
      baseAngle: -Math.PI * 0.25,
      baseRadius: 152,
      radialAmp: 15,
      radialFreq: 0.48,
      swayAmp: 0.11,
      swayFreq: 0.37,
      phase: 1.7,
    },
    {
      key: "devrel",
      baseAngle: Math.PI * 0.25,
      baseRadius: 150,
      radialAmp: 14,
      radialFreq: 0.52,
      swayAmp: 0.11,
      swayFreq: 0.45,
      phase: 3.1,
    },
    {
      key: "finance",
      baseAngle: Math.PI * 0.75,
      baseRadius: 148,
      radialAmp: 13,
      radialFreq: 0.44,
      swayAmp: 0.11,
      swayFreq: 0.39,
      phase: 4.5,
    },
  ];

  const buttonMap = new Map(buttons.map((btn) => [btn.dataset.domain, btn]));
  let simTime = 0;
  let lastTimestamp = null;
  let currentSpeed = 1;
  let targetSpeed = 1;
  let rafId = null;
  let isStageVisible = true;
  let hoveredDomain = null;

  const setHoveredDomain = (domain) => {
    hoveredDomain = domain;
    targetSpeed = domain ? 0 : 1;
    stage.classList.toggle("is-orbit-paused", Boolean(domain));
    links.forEach(({ el, pair }) => {
      const connected = Boolean(domain) && pair.includes(domain);
      el.classList.toggle("is-highlighted", connected);
      el.classList.toggle("is-dimmed", Boolean(domain) && !connected);
    });
  };

  buttons.forEach((btn) => {
    const domain = btn.dataset.domain;
    btn.addEventListener("pointerenter", () => setHoveredDomain(domain));
    btn.addEventListener("pointerleave", () => {
      if (hoveredDomain === domain) setHoveredDomain(null);
    });
    btn.addEventListener("focus", () => setHoveredDomain(domain));
    btn.addEventListener("blur", () => {
      if (hoveredDomain === domain) setHoveredDomain(null);
    });
    btn.addEventListener("click", () => {
      setHoveredDomain(null);
      navigateToDomain(domain);
    });
  });

  const renderPositions = (t) => {
    const coords = new Map();
    const orbitAngle = t * 0.17;

    nodeConfigs.forEach((cfg) => {
      const angle =
        cfg.baseAngle +
        orbitAngle +
        Math.sin(t * cfg.swayFreq + cfg.phase) * cfg.swayAmp;
      const radius =
        cfg.baseRadius + Math.sin(t * cfg.radialFreq + cfg.phase) * cfg.radialAmp;
      const x = center + Math.cos(angle) * radius;
      const y = center + Math.sin(angle) * radius;
      coords.set(cfg.key, { x, y });

      const dotGroup = dots.get(cfg.key);
      if (dotGroup) {
        dotGroup.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      }

      const btn = buttonMap.get(cfg.key);
      if (btn) {
        btn.style.left = `${((x / size) * 100).toFixed(3)}%`;
        btn.style.top = `${((y / size) * 100).toFixed(3)}%`;
      }
    });

    links.forEach(({ el, pair, isCross }, idx) => {
      const a = coords.get(pair[0]);
      const b = coords.get(pair[1]);
      if (!a || !b) return;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      let cx;
      let cy;
      if (isCross) {
        const wave = Math.sin(t * 0.7 + idx * 1.9) * 26;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        cx = center + (-dy / len) * wave;
        cy = center + (dx / len) * wave;
      } else {
        cx = mx * 0.66 + center * 0.34;
        cy = my * 0.66 + center * 0.34;
      }
      el.setAttribute(
        "d",
        `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
      );
    });
  };

  const stopLoop = () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTimestamp = null;
  };

  const tick = (timestamp) => {
    if (lastTimestamp === null) lastTimestamp = timestamp;
    const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;

    currentSpeed += (targetSpeed - currentSpeed) * Math.min(1, dt * 7);
    simTime += dt * currentSpeed;
    renderPositions(simTime);

    if (
      isStageVisible &&
      document.visibilityState === "visible" &&
      !reducedMotionQuery.matches
    ) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
      lastTimestamp = null;
    }
  };

  const startLoop = () => {
    if (
      rafId !== null ||
      reducedMotionQuery.matches ||
      !isStageVisible ||
      document.visibilityState !== "visible"
    ) {
      return;
    }
    lastTimestamp = null;
    rafId = window.requestAnimationFrame(tick);
  };

  renderPositions(0);
  startLoop();

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        isStageVisible = entry.isIntersecting;
        if (isStageVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 },
    );
    observer.observe(stage);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") startLoop();
    else stopLoop();
  });

  reducedMotionQuery.addEventListener?.("change", () => {
    if (reducedMotionQuery.matches) {
      stopLoop();
      renderPositions(0);
    } else {
      startLoop();
    }
  });
}

setupHeroConstellation();
