import {
  ArrowRight,
  ArrowUp,
  BarChart3,
  CalendarDays,
  Bell,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ContactRound,
  CreditCard,
  Globe2,
  GraduationCap,
  HeartPulse,
  Hotel,
  Landmark,
  Layers3,
  Lightbulb,
  LockKeyhole,
  Mail,
  Menu,
  Phone,
  MessageCircle,
  MousePointerClick,
  Quote,
  QrCode,
  RadioTower,
  ShoppingBag,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Target,
  TrendingUp,
  Trophy,
  UsersRound,
  Wifi,
  WandSparkles,
  X,
  Zap,
  Send,
} from "lucide-react";
import {
  type FormEvent,
  useEffect,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";

import { ROUTES } from "../../constants/routes";

import "./LandingPage.css";

const heroStats = [
  {
    label: "Smart profiles",
    value: "250K+",
  },
  {
    label: "Interactions",
    value: "12M+",
  },
  {
    label: "Platform uptime",
    value: "99.9%",
  },
];

const dashboardStats = [
  {
    icon: MousePointerClick,
    label: "Total taps",
    value: "12.8K",
    change: "+18.4%",
  },
  {
    icon: UsersRound,
    label: "New leads",
    value: "428",
    change: "+12.7%",
  },
  {
    icon: BarChart3,
    label: "Conversion",
    value: "38%",
    change: "+6.2%",
  },
];



const platformFeatures = [
  {
    icon: CreditCard,
    title: "Digital Business Cards",
    description:
      "Create premium digital identities with live contact details, social links, portfolios and branded actions.",
    accent: "purple",
  },
  {
    icon: RadioTower,
    title: "NFC Smart Experiences",
    description:
      "Turn a simple tap into a memorable customer journey with instant profile sharing and intelligent tracking.",
    accent: "cyan",
  },
  {
    icon: QrCode,
    title: "Dynamic QR Campaigns",
    description:
      "Generate editable, reusable and trackable QR experiences for campaigns, teams, events and products.",
    accent: "pink",
  },
  {
    icon: ContactRound,
    title: "Lead Capture CRM",
    description:
      "Collect new contacts, organize follow-ups and move every conversation forward from one workspace.",
    accent: "green",
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    description:
      "See taps, scans, clicks, conversions, locations and customer interest with clear business intelligence.",
    accent: "blue",
  },
  {
    icon: Bot,
    title: "AiGO Assistant",
    description:
      "Use your AI business copilot to discover opportunities, generate content and improve customer follow-up.",
    accent: "orange",
  },
];

const experienceTabs = [
  {
    icon: RadioTower,
    label: "NFC",
    title: "Tap once. Connect instantly.",
    description:
      "SmartTap NFC helps professionals and businesses share verified digital identities in one seamless tap.",
    points: [
      "Instant profile sharing",
      "No app required",
      "Live editable content",
      "Real-time tap analytics",
    ],
  },
  {
    icon: QrCode,
    label: "QR",
    title: "One code. Unlimited possibilities.",
    description:
      "Create dynamic QR experiences that stay editable even after printing and track every scan.",
    points: [
      "Dynamic destination updates",
      "Branded QR design",
      "Campaign performance tracking",
      "Multi-channel sharing",
    ],
  },
  {
    icon: Bot,
    label: "AiGO",
    title: "Your intelligent growth copilot.",
    description:
      "AiGO studies engagement signals and helps your team act on the most valuable opportunities.",
    points: [
      "Lead prioritization",
      "Follow-up suggestions",
      "Smart content generation",
      "Business insights",
    ],
  },
];

const growthMetrics = [
  {
    label: "Engagement growth",
    value: "84%",
  },
  {
    label: "Faster lead capture",
    value: "3.2x",
  },
  {
    label: "Profile completion",
    value: "96%",
  },
];



const analyticsCards = [
  {
    label: "Profile views",
    value: "24,892",
    change: "+18.6%",
    icon: MousePointerClick,
  },
  {
    label: "Qualified leads",
    value: "1,284",
    change: "+12.4%",
    icon: UsersRound,
  },
  {
    label: "Conversion rate",
    value: "41.7%",
    change: "+8.2%",
    icon: TrendingUp,
  },
  {
    label: "Active campaigns",
    value: "36",
    change: "+5 new",
    icon: QrCode,
  },
];

const testimonials = [
  {
    name: "Priya S.",
    role: "Marketing Director",
    company: "NovaEdge",
    text:
      "SmartTap made our customer interactions feel premium. The team finally has one workspace for identity, leads and analytics.",
  },
  {
    name: "Vikram R.",
    role: "Business Founder",
    company: "ScaleMint",
    text:
      "The NFC and QR experiences are incredibly smooth. AiGO also helps us focus on the leads most likely to convert.",
  },
  {
    name: "Nisha K.",
    role: "Growth Consultant",
    company: "OrbitBridge",
    text:
      "It feels like a true enterprise product. The design, speed and clarity make SmartTap stand out immediately.",
  },
];

const pricingHighlights = [
  "Unlimited digital card updates",
  "NFC and QR engagement tracking",
  "Lead and customer management",
  "AiGO business insights",
  "Reports and analytics",
  "Priority workspace support",
];



const industrySolutions = [
  {
    icon: Store,
    title: "Retail & Commerce",
    description:
      "Connect physical stores with digital product journeys, campaigns, loyalty and customer follow-up.",
    accent: "purple",
  },
  {
    icon: GraduationCap,
    title: "Education",
    description:
      "Create intelligent identity, event, admission and campus networking experiences for institutions.",
    accent: "blue",
  },
  {
    icon: HeartPulse,
    title: "Healthcare",
    description:
      "Share trusted professional profiles, service information and appointment touchpoints securely.",
    accent: "green",
  },
  {
    icon: Hotel,
    title: "Hospitality",
    description:
      "Deliver memorable guest experiences through NFC, QR, smart profiles and instant service access.",
    accent: "orange",
  },
  {
    icon: Landmark,
    title: "Enterprise Teams",
    description:
      "Standardize employee identities, customer engagement and analytics across departments and regions.",
    accent: "cyan",
  },
  {
    icon: ShoppingBag,
    title: "Events & Exhibitions",
    description:
      "Capture leads instantly, share branded information and measure every visitor interaction.",
    accent: "pink",
  },
];

const integrations = [
  {
    icon: MessageCircle,
    name: "WhatsApp",
    description: "Instant customer conversations",
  },
  {
    icon: Mail,
    name: "Email",
    description: "Professional follow-up journeys",
  },
  {
    icon: QrCode,
    name: "Dynamic QR",
    description: "Trackable campaign connections",
  },
  {
    icon: RadioTower,
    name: "NFC",
    description: "One-tap physical experiences",
  },
  {
    icon: ContactRound,
    name: "CRM",
    description: "Lead and customer organization",
  },
  {
    icon: Bot,
    name: "AiGO",
    description: "Intelligent business actions",
  },
];

const faqItems = [
  {
    question: "What is SmartTap?",
    answer:
      "SmartTap is an intelligent digital networking and customer engagement platform that combines digital business cards, NFC, dynamic QR codes, lead management, analytics, reports and AiGO assistance in one workspace.",
  },
  {
    question: "Does the customer need to install an app?",
    answer:
      "No. SmartTap profiles, NFC experiences and QR destinations can open directly in a modern mobile browser, making sharing fast and friction-free.",
  },
  {
    question: "Can I edit my profile after sharing it?",
    answer:
      "Yes. Your SmartTap identity remains editable, so contact information, social links, branding and content can be updated without replacing the original shared link, NFC tag or dynamic QR code.",
  },
  {
    question: "Can SmartTap capture leads?",
    answer:
      "Yes. SmartTap can collect lead information, organize contacts, support follow-up and show engagement insights from profile views, NFC taps and QR scans.",
  },
  {
    question: "Is SmartTap suitable for teams and enterprises?",
    answer:
      "Yes. The platform is designed for individual professionals, growing teams, institutions and enterprise workspaces that need consistent digital identity, analytics and customer engagement.",
  },
  {
    question: "Where does the Login button go?",
    answer:
      "Every Login button on this landing page connects directly to your existing SmartTap login route, so users can move from the public website into the application immediately.",
  },
];



const comparisonRows = [
  {
    label: "Professional digital identity",
    traditional: "Static and limited",
    smarttap: "Live, editable and branded",
  },
  {
    label: "Customer engagement",
    traditional: "No visibility",
    smarttap: "Tracked across NFC, QR and links",
  },
  {
    label: "Lead capture",
    traditional: "Manual collection",
    smarttap: "Instant and organized",
  },
  {
    label: "Business intelligence",
    traditional: "Scattered data",
    smarttap: "AiGO-powered insights",
  },
  {
    label: "Team consistency",
    traditional: "Difficult to control",
    smarttap: "Unified enterprise workspace",
  },
];

const roadmapItems = [
  {
    icon: Lightbulb,
    title: "Create",
    description:
      "Build a premium SmartTap identity with your brand, profile, links and actions.",
  },
  {
    icon: RadioTower,
    title: "Connect",
    description:
      "Share instantly through NFC, dynamic QR, direct links, WhatsApp and email.",
  },
  {
    icon: Target,
    title: "Convert",
    description:
      "Capture qualified leads and guide every customer toward the next best action.",
  },
  {
    icon: Trophy,
    title: "Grow",
    description:
      "Use analytics and AiGO intelligence to improve performance continuously.",
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const [activeExperience, setActiveExperience] =
    useState(0);

  const [openFaq, setOpenFaq] =
    useState<number | null>(0);

  const [isMobileMenuOpen, setIsMobileMenuOpen] =
    useState(false);

  const [showBackToTop, setShowBackToTop] =
    useState(false);

  const [isDemoOpen, setIsDemoOpen] =
    useState(false);

  const [demoForm, setDemoForm] =
    useState({
      name: "",
      email: "",
      company: "",
      phone: "",
    });

  const [demoSubmitted, setDemoSubmitted] =
    useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(
        window.scrollY > 700,
      );
    };

    window.addEventListener(
      "scroll",
      handleScroll,
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll,
      );
    };
  }, []);

  const openDemo = () => {
    setDemoSubmitted(false);
    setIsDemoOpen(true);
  };

  const closeDemo = () => {
    setIsDemoOpen(false);
  };

  const submitDemo = (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (
      !demoForm.name.trim() ||
      !demoForm.email.trim()
    ) {
      window.alert(
        "Please enter your name and email.",
      );
      return;
    }

    setDemoSubmitted(true);
  };

  const scrollToSection = (
    id: string,
  ) => {
    document
      .getElementById(id)
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

    setIsMobileMenuOpen(false);
  };

  const selectedExperience =
    experienceTabs[activeExperience];

  const goToLogin = () => {
    navigate(ROUTES.AUTH.LOGIN);
  };

  const goToRegister = () => {
    navigate(ROUTES.AUTH.REGISTER);
  };

  return (
    <main className="smarttap-landing">
      <div className="smarttap-landing__grid" />
      <div className="smarttap-landing__aurora smarttap-landing__aurora--one" />
      <div className="smarttap-landing__aurora smarttap-landing__aurora--two" />
      <div className="smarttap-landing__aurora smarttap-landing__aurora--three" />

      <header className="smarttap-nav">
        <button
          type="button"
          className="smarttap-brand"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: "smooth",
            })
          }
        >
          <span className="smarttap-brand__icon">
            <Wifi
              size={26}
              strokeWidth={2.8}
            />
          </span>

          <span className="smarttap-brand__copy">
            <strong>SmartTap</strong>
            <small>
              Powered by AiGONIC
            </small>
          </span>
        </button>

        <nav className="smarttap-nav__links">
          <button
            type="button"
            onClick={() =>
              scrollToSection("platform")
            }
          >
            Platform
          </button>

          <button
            type="button"
            onClick={() =>
              scrollToSection("solutions")
            }
          >
            Solutions
          </button>

          <button
            type="button"
            onClick={() =>
              scrollToSection("intelligence")
            }
          >
            Intelligence
          </button>

          <button
            type="button"
            onClick={() =>
              scrollToSection("enterprise")
            }
          >
            Enterprise
          </button>
        </nav>

        <div className="smarttap-nav__actions">
          <button
            type="button"
            className="smarttap-nav__menu-button"
            aria-label="Open navigation menu"
            onClick={() =>
              setIsMobileMenuOpen(
                (current) => !current,
              )
            }
          >
            {isMobileMenuOpen ? (
              <X size={20} />
            ) : (
              <Menu size={20} />
            )}
          </button>

          <button
            type="button"
            className="smarttap-button smarttap-button--ghost"
            onClick={goToLogin}
          >
            Login
          </button>

          <button
            type="button"
            className="smarttap-button smarttap-button--primary"
            onClick={goToRegister}
          >
            Get started
            <ArrowRight size={17} />
          </button>
        </div>
      </header>

      <nav
        className={[
          "smarttap-mobile-nav",
          isMobileMenuOpen
            ? "is-open"
            : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {[
          ["Platform", "platform"],
          ["Solutions", "solutions"],
          ["Intelligence", "intelligence"],
          ["Industries", "industries"],
          ["FAQ", "faq"],
        ].map(([label, id]) => (
          <button
            key={id}
            type="button"
            onClick={() =>
              scrollToSection(id)
            }
          >
            <span>{label}</span>
            <ChevronRight size={17} />
          </button>
        ))}

        <button
          type="button"
          className="smarttap-mobile-nav__login"
          onClick={goToLogin}
        >
          Login to SmartTap
          <ArrowRight size={17} />
        </button>
      </nav>

      <section className="smarttap-hero">
        <div className="smarttap-hero__copy">
          <span className="smarttap-eyebrow">
            <Sparkles size={16} />
            AI-powered digital networking
          </span>

          <h1>
            The future of
            <span>
              digital connections.
            </span>
          </h1>

          <p>
            SmartTap brings digital business
            cards, NFC, dynamic QR, CRM,
            analytics and AiGO intelligence
            into one premium enterprise
            workspace.
          </p>

          <div className="smarttap-hero__actions">
            <button
              type="button"
              className="smarttap-button smarttap-button--hero"
              onClick={goToLogin}
            >
              Login to SmartTap
              <ArrowRight size={19} />
            </button>

            <button
              type="button"
              className="smarttap-button smarttap-button--secondary"
              onClick={goToRegister}
            >
              Start free
              <ChevronRight size={18} />
            </button>

            <button
              type="button"
              className="smarttap-button smarttap-button--demo"
              onClick={openDemo}
            >
              <CalendarDays size={18} />
              Book demo
            </button>
          </div>

          <div className="smarttap-hero__trust">
            <div className="smarttap-hero__trust-icon">
              <ShieldCheck size={18} />
            </div>

            <div>
              <strong>
                Enterprise-grade security
              </strong>

              <span>
                Built for modern teams,
                professionals and growing
                businesses.
              </span>
            </div>
          </div>

          <div className="smarttap-hero__stats">
            {heroStats.map(
              ({
                label,
                value,
              }) => (
                <article key={label}>
                  <strong>
                    {value}
                  </strong>

                  <span>
                    {label}
                  </span>
                </article>
              ),
            )}
          </div>
        </div>

        <div className="smarttap-hero__visual">
          <div className="smarttap-visual__orbit smarttap-visual__orbit--one" />
          <div className="smarttap-visual__orbit smarttap-visual__orbit--two" />

          <div className="smarttap-dashboard">
            <header className="smarttap-dashboard__topbar">
              <div className="smarttap-dashboard__brand">
                <span>
                  <Wifi
                    size={19}
                    strokeWidth={2.8}
                  />
                </span>

                <div>
                  <strong>
                    SmartTap
                  </strong>

                  <small>
                    Intelligent workspace
                  </small>
                </div>
              </div>

              <div className="smarttap-dashboard__top-actions">
                <button type="button">
                  <Bell size={16} />
                </button>

                <span>
                  AN
                </span>
              </div>
            </header>

            <div className="smarttap-dashboard__body">
              <aside className="smarttap-dashboard__sidebar">
                <button
                  type="button"
                  className="is-active"
                >
                  <BarChart3 size={17} />
                </button>

                <button type="button">
                  <CreditCard size={17} />
                </button>

                <button type="button">
                  <RadioTower size={17} />
                </button>

                <button type="button">
                  <QrCode size={17} />
                </button>

                <button type="button">
                  <Bot size={17} />
                </button>
              </aside>

              <section className="smarttap-dashboard__content">
                <div className="smarttap-dashboard__welcome">
                  <div>
                    <span>
                      <Sparkles size={14} />
                      Good morning, Arun
                    </span>

                    <h3>
                      Grow smarter today.
                    </h3>

                    <p>
                      AiGO found 8 high-value
                      engagement opportunities
                      for your workspace.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={goToLogin}
                  >
                    View insights
                    <ArrowRight size={15} />
                  </button>
                </div>

                <div className="smarttap-dashboard__stats">
                  {dashboardStats.map(
                    ({
                      icon: Icon,
                      label,
                      value,
                      change,
                    }) => (
                      <article key={label}>
                        <span>
                          <Icon size={18} />
                        </span>

                        <div>
                          <small>
                            {label}
                          </small>

                          <strong>
                            {value}
                          </strong>
                        </div>

                        <b>
                          {change}
                        </b>
                      </article>
                    ),
                  )}
                </div>

                <div className="smarttap-dashboard__analytics">
                  <header>
                    <div>
                      <small>
                        Engagement analytics
                      </small>

                      <strong>
                        Performance overview
                      </strong>
                    </div>

                    <span>
                      +24.8%
                    </span>
                  </header>

                  <div className="smarttap-dashboard__chart">
                    {[
                      46,
                      58,
                      52,
                      70,
                      64,
                      84,
                      76,
                      95,
                    ].map(
                      (
                        height,
                        index,
                      ) => (
                        <i
                          key={index}
                          style={{
                            height:
                              `${height}%`,
                          }}
                        />
                      ),
                    )}
                  </div>
                </div>
              </section>
            </div>
          </div>

          <article className="smarttap-float smarttap-float--nfc">
            <span>
              <RadioTower size={20} />
            </span>

            <div>
              <small>
                NFC activity
              </small>

              <strong>
                New tap received
              </strong>
            </div>

            <CheckCircle2 size={18} />
          </article>

          <article className="smarttap-float smarttap-float--ai">
            <span>
              <Bot size={20} />
            </span>

            <div>
              <small>
                AiGO insight
              </small>

              <strong>
                3 hot leads detected
              </strong>
            </div>
          </article>

          <article className="smarttap-float smarttap-float--qr">
            <QrCode size={19} />

            <span>
              Dynamic QR ready
            </span>
          </article>

          <article className="smarttap-float smarttap-float--speed">
            <Zap size={18} />

            <span>
              Real-time intelligence
            </span>
          </article>
        </div>
      </section>


      <section className="smarttap-platform" id="platform">
        <header className="smarttap-section-heading">
          <span>
            <Layers3 size={16} />
            One intelligent platform
          </span>

          <h2>
            Everything your business needs to
            <b>connect, understand and grow.</b>
          </h2>

          <p>
            SmartTap unifies professional digital identity,
            NFC, QR, CRM, analytics and AI into one premium
            enterprise experience.
          </p>
        </header>

        <div className="smarttap-feature-grid">
          {platformFeatures.map(
            ({
              icon: Icon,
              title,
              description,
              accent,
            }) => (
              <article
                key={title}
                className={`smarttap-feature-card smarttap-feature-card--${accent}`}
              >
                <span className="smarttap-feature-card__icon">
                  <Icon size={24} />
                </span>

                <h3>{title}</h3>
                <p>{description}</p>

                <button
                  type="button"
                  onClick={goToLogin}
                >
                  Explore feature
                  <ArrowRight size={16} />
                </button>
              </article>
            ),
          )}
        </div>
      </section>

      <section className="smarttap-experience" id="solutions">
        <div className="smarttap-experience__copy">
          <span className="smarttap-section-label">
            <WandSparkles size={16} />
            Designed for real interactions
          </span>

          <h2>
            Powerful technology.
            <b>Beautifully simple.</b>
          </h2>

          <p>
            Every SmartTap experience is designed to feel
            instant, intuitive and memorable for both your team
            and your customers.
          </p>

          <div className="smarttap-experience__tabs">
            {experienceTabs.map(
              (
                {
                  icon: Icon,
                  label,
                },
                index,
              ) => (
                <button
                  key={label}
                  type="button"
                  className={
                    activeExperience === index
                      ? "is-active"
                      : ""
                  }
                  onClick={() =>
                    setActiveExperience(index)
                  }
                >
                  <Icon size={17} />
                  {label}
                </button>
              ),
            )}
          </div>

          <div className="smarttap-experience__details">
            <h3>{selectedExperience.title}</h3>
            <p>{selectedExperience.description}</p>

            <ul>
              {selectedExperience.points.map(
                (point) => (
                  <li key={point}>
                    <span>
                      <Check size={15} />
                    </span>
                    {point}
                  </li>
                ),
              )}
            </ul>

            <button
              type="button"
              className="smarttap-button smarttap-button--primary"
              onClick={goToLogin}
            >
              Experience SmartTap
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        <div className="smarttap-experience__visual">
          <div className="smarttap-experience__halo" />

          <div className="smarttap-phone">
            <div className="smarttap-phone__notch" />

            <div className="smarttap-phone__screen">
              <div className="smarttap-phone__cover">
                <span>
                  <Wifi size={18} />
                  SmartTap
                </span>
              </div>

              <div className="smarttap-phone__profile">
                <div className="smarttap-phone__avatar">
                  AN
                </div>

                <h3>Arun N.</h3>
                <p>Founder & Workspace Admin</p>

                <div className="smarttap-phone__actions">
                  <button type="button">
                    Call
                  </button>
                  <button type="button">
                    WhatsApp
                  </button>
                </div>

                <article>
                  <span>
                    <Globe2 size={18} />
                  </span>

                  <div>
                    <small>Website</small>
                    <strong>aigonicai.com</strong>
                  </div>
                </article>

                <article>
                  <span>
                    <MessageCircle size={18} />
                  </span>

                  <div>
                    <small>Connect</small>
                    <strong>Start a conversation</strong>
                  </div>
                </article>

                <article>
                  <span>
                    <ShieldCheck size={18} />
                  </span>

                  <div>
                    <small>Identity</small>
                    <strong>Verified professional</strong>
                  </div>
                </article>
              </div>
            </div>
          </div>

          <article className="smarttap-experience-float smarttap-experience-float--tap">
            <span>
              <RadioTower size={20} />
            </span>

            <div>
              <small>NFC ready</small>
              <strong>Tap to connect</strong>
            </div>
          </article>

          <article className="smarttap-experience-float smarttap-experience-float--scan">
            <span>
              <ScanLine size={20} />
            </span>

            <div>
              <small>QR active</small>
              <strong>Scan instantly</strong>
            </div>
          </article>
        </div>
      </section>

      <section className="smarttap-intelligence" id="intelligence">
        <div className="smarttap-intelligence__visual">
          <div className="smarttap-ai-panel">
            <header>
              <div>
                <span>
                  <Bot size={22} />
                </span>

                <div>
                  <small>AiGO Assistant</small>
                  <strong>Business intelligence copilot</strong>
                </div>
              </div>

              <i>
                <span />
                Live
              </i>
            </header>

            <div className="smarttap-ai-panel__message">
              <span>
                <Sparkles size={18} />
              </span>

              <div>
                <small>AiGO insight</small>
                <p>
                  Your NFC campaign generated 38 new leads.
                  Seven contacts show high buying intent.
                </p>
              </div>
            </div>

            <div className="smarttap-ai-panel__recommendations">
              <article>
                <span>
                  <UsersRound size={18} />
                </span>

                <div>
                  <small>Priority leads</small>
                  <strong>7 contacts</strong>
                </div>

                <b>High intent</b>
              </article>

              <article>
                <span>
                  <MessageCircle size={18} />
                </span>

                <div>
                  <small>Best next action</small>
                  <strong>Send follow-up</strong>
                </div>

                <ChevronRight size={17} />
              </article>

              <article>
                <span>
                  <BarChart3 size={18} />
                </span>

                <div>
                  <small>Growth opportunity</small>
                  <strong>+24.8%</strong>
                </div>

                <ChevronRight size={17} />
              </article>
            </div>

            <div className="smarttap-ai-panel__input">
              <span>
                Ask AiGO about your business...
              </span>

              <button
                type="button"
                onClick={goToLogin}
              >
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="smarttap-intelligence__copy">
          <span className="smarttap-section-label">
            <Bot size={16} />
            Intelligence that takes action
          </span>

          <h2>
            Meet AiGO.
            <b>Your growth copilot.</b>
          </h2>

          <p>
            AiGO transforms engagement data into clear,
            practical actions so your team always knows what
            deserves attention next.
          </p>

          <div className="smarttap-growth-metrics">
            {growthMetrics.map(
              ({
                label,
                value,
              }) => (
                <article key={label}>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </article>
              ),
            )}
          </div>

          <ul className="smarttap-intelligence__list">
            {[
              "Discover high-intent leads automatically",
              "Generate personalized follow-up ideas",
              "Understand campaign performance instantly",
              "Turn interactions into measurable growth",
            ].map((item) => (
              <li key={item}>
                <span>
                  <CheckCircle2 size={16} />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="smarttap-button smarttap-button--hero"
            onClick={goToLogin}
          >
            Explore AiGO
            <ArrowRight size={18} />
          </button>
        </div>
      </section>



      <section className="smarttap-analytics-showcase" id="analytics">
        <div className="smarttap-analytics-showcase__copy">
          <span className="smarttap-section-label">
            <BarChart3 size={16} />
            Enterprise analytics
          </span>

          <h2>
            Every interaction.
            <b>Clearly understood.</b>
          </h2>

          <p>
            SmartTap turns taps, scans, clicks and customer
            actions into beautiful intelligence your team can
            actually use.
          </p>

          <div className="smarttap-analytics-points">
            {[
              "Track performance across cards, NFC and QR",
              "Understand customer interest in real time",
              "Identify your highest-performing campaigns",
              "Turn data into practical growth actions",
            ].map((item) => (
              <article key={item}>
                <span>
                  <Check size={15} />
                </span>
                {item}
              </article>
            ))}
          </div>

          <button
            type="button"
            className="smarttap-button smarttap-button--primary"
            onClick={goToLogin}
          >
            Open analytics
            <ArrowRight size={18} />
          </button>
        </div>

        <div className="smarttap-analytics-showcase__visual">
          <div className="smarttap-analytics-board">
            <header>
              <div>
                <span>
                  <BarChart3 size={22} />
                </span>

                <div>
                  <small>SmartTap Analytics</small>
                  <strong>Business performance</strong>
                </div>
              </div>

              <button type="button">
                Last 30 days
                <ChevronRight size={15} />
              </button>
            </header>

            <div className="smarttap-analytics-board__cards">
              {analyticsCards.map(
                ({
                  label,
                  value,
                  change,
                  icon: Icon,
                }) => (
                  <article key={label}>
                    <span>
                      <Icon size={18} />
                    </span>

                    <div>
                      <small>{label}</small>
                      <strong>{value}</strong>
                    </div>

                    <b>{change}</b>
                  </article>
                ),
              )}
            </div>

            <div className="smarttap-analytics-board__main">
              <section>
                <header>
                  <div>
                    <small>Engagement trend</small>
                    <strong>Tap and scan activity</strong>
                  </div>

                  <span>+28.4%</span>
                </header>

                <div className="smarttap-line-chart">
                  <svg
                    viewBox="0 0 600 220"
                    role="img"
                    aria-label="Engagement growth chart"
                  >
                    <defs>
                      <linearGradient
                        id="smarttapLine"
                        x1="0"
                        x2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#6C3BFF"
                        />
                        <stop
                          offset="100%"
                          stopColor="#38BDF8"
                        />
                      </linearGradient>

                      <linearGradient
                        id="smarttapArea"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#6C3BFF"
                          stopOpacity=".35"
                        />
                        <stop
                          offset="100%"
                          stopColor="#6C3BFF"
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>

                    <path
                      d="M15 175 C80 155, 110 170, 165 132 S260 145, 310 95 S405 110, 455 60 S530 75, 585 28"
                      fill="none"
                      stroke="url(#smarttapLine)"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />

                    <path
                      d="M15 175 C80 155, 110 170, 165 132 S260 145, 310 95 S405 110, 455 60 S530 75, 585 28 L585 215 L15 215 Z"
                      fill="url(#smarttapArea)"
                    />
                  </svg>
                </div>
              </section>

              <aside>
                <header>
                  <small>Top channels</small>
                  <strong>Engagement source</strong>
                </header>

                {[
                  ["NFC", "46%", "cyan"],
                  ["QR Codes", "32%", "purple"],
                  ["Direct links", "22%", "green"],
                ].map(
                  ([label, value, accent]) => (
                    <article key={label}>
                      <div>
                        <span>{label}</span>
                        <strong>{value}</strong>
                      </div>

                      <i>
                        <b
                          className={`is-${accent}`}
                          style={{
                            width: value,
                          }}
                        />
                      </i>
                    </article>
                  ),
                )}
              </aside>
            </div>
          </div>
        </div>
      </section>

      <section className="smarttap-stories" id="stories">
        <header className="smarttap-section-heading">
          <span>
            <Quote size={16} />
            Customer stories
          </span>

          <h2>
            Built to impress.
            <b>Trusted to perform.</b>
          </h2>

          <p>
            Teams choose SmartTap because it looks premium,
            feels effortless and helps every interaction
            become more valuable.
          </p>
        </header>

        <div className="smarttap-testimonial-grid">
          {testimonials.map(
            ({
              name,
              role,
              company,
              text,
            }) => (
              <article key={name}>
                <div className="smarttap-testimonial-grid__stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={15}
                      fill="currentColor"
                    />
                  ))}
                </div>

                <p>“{text}”</p>

                <footer>
                  <span>
                    {name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)}
                  </span>

                  <div>
                    <strong>{name}</strong>
                    <small>
                      {role} · {company}
                    </small>
                  </div>
                </footer>
              </article>
            ),
          )}
        </div>
      </section>

      <section
        className="smarttap-enterprise-cta"
        id="enterprise"
      >
        <div className="smarttap-enterprise-cta__pattern" />

        <div className="smarttap-enterprise-cta__copy">
          <span className="smarttap-section-label">
            <Sparkles size={16} />
            SmartTap Enterprise
          </span>

          <h2>
            One workspace.
            <b>Unlimited growth potential.</b>
          </h2>

          <p>
            Build your digital identity, connect every
            touchpoint and grow with intelligence from one
            premium platform.
          </p>

          <div>
            <button
              type="button"
              className="smarttap-button smarttap-button--hero"
              onClick={goToLogin}
            >
              Login to SmartTap
              <ArrowRight size={18} />
            </button>

            <button
              type="button"
              className="smarttap-button smarttap-button--secondary"
              onClick={goToRegister}
            >
              Create workspace
            </button>
          </div>
        </div>

        <div className="smarttap-enterprise-cta__panel">
          <header>
            <div>
              <span>
                <Wifi size={21} />
              </span>

              <div>
                <small>SmartTap Business</small>
                <strong>Enterprise-ready workspace</strong>
              </div>
            </div>

            <i>Recommended</i>
          </header>

          <ul>
            {pricingHighlights.map((item) => (
              <li key={item}>
                <span>
                  <CheckCircle2 size={16} />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={goToRegister}
          >
            Get started
            <ArrowRight size={17} />
          </button>
        </div>
      </section>



      <section className="smarttap-industries" id="industries">
        <header className="smarttap-section-heading">
          <span>
            <Globe2 size={16} />
            Built across industries
          </span>

          <h2>
            One platform.
            <b>Many powerful possibilities.</b>
          </h2>

          <p>
            SmartTap adapts to the way different industries
            connect, share information, capture interest and
            build long-term customer relationships.
          </p>
        </header>

        <div className="smarttap-industry-grid">
          {industrySolutions.map(
            ({
              icon: Icon,
              title,
              description,
              accent,
            }) => (
              <article
                key={title}
                className={`smarttap-industry-card smarttap-industry-card--${accent}`}
              >
                <span>
                  <Icon size={24} />
                </span>

                <h3>{title}</h3>
                <p>{description}</p>

                <button
                  type="button"
                  onClick={goToLogin}
                >
                  View solution
                  <ArrowRight size={16} />
                </button>
              </article>
            ),
          )}
        </div>
      </section>

      <section className="smarttap-integrations">
        <div className="smarttap-integrations__copy">
          <span className="smarttap-section-label">
            <Layers3 size={16} />
            Connected by design
          </span>

          <h2>
            Your business tools.
            <b>Working beautifully together.</b>
          </h2>

          <p>
            SmartTap connects the channels your customers
            already use, giving every interaction a smoother
            path from first contact to meaningful action.
          </p>

          <button
            type="button"
            className="smarttap-button smarttap-button--primary"
            onClick={goToLogin}
          >
            Explore connections
            <ArrowRight size={18} />
          </button>
        </div>

        <div className="smarttap-integrations__visual">
          <div className="smarttap-integration-orbit smarttap-integration-orbit--one" />
          <div className="smarttap-integration-orbit smarttap-integration-orbit--two" />

          <div className="smarttap-integration-core">
            <span>
              <Wifi
                size={34}
                strokeWidth={2.8}
              />
            </span>

            <strong>SmartTap</strong>
            <small>Unified workspace</small>
          </div>

          {integrations.map(
            (
              {
                icon: Icon,
                name,
                description,
              },
              index,
            ) => (
              <article
                key={name}
                className={`smarttap-integration-node smarttap-integration-node--${index + 1}`}
              >
                <span>
                  <Icon size={20} />
                </span>

                <div>
                  <strong>{name}</strong>
                  <small>{description}</small>
                </div>
              </article>
            ),
          )}
        </div>
      </section>

      <section className="smarttap-faq" id="faq">
        <div className="smarttap-faq__copy">
          <span className="smarttap-section-label">
            <Sparkles size={16} />
            Frequently asked questions
          </span>

          <h2>
            Clear answers.
            <b>Confident decisions.</b>
          </h2>

          <p>
            Everything you need to understand how SmartTap
            helps professionals, teams and enterprises create
            smarter digital connections.
          </p>

          <div className="smarttap-faq__support">
            <span>
              <MessageCircle size={21} />
            </span>

            <div>
              <small>Need more help?</small>
              <strong>Talk to the SmartTap team</strong>
            </div>

            <button
              type="button"
              onClick={goToLogin}
            >
              Login
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        <div className="smarttap-faq__list">
          {faqItems.map(
            (
              {
                question,
                answer,
              },
              index,
            ) => {
              const isOpen =
                openFaq === index;

              return (
                <article
                  key={question}
                  className={
                    isOpen
                      ? "is-open"
                      : ""
                  }
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenFaq(
                        isOpen
                          ? null
                          : index,
                      )
                    }
                  >
                    <span>
                      {String(
                        index + 1,
                      ).padStart(
                        2,
                        "0",
                      )}
                    </span>

                    <strong>
                      {question}
                    </strong>

                    <i>
                      <ChevronDown
                        size={18}
                      />
                    </i>
                  </button>

                  <div>
                    <p>{answer}</p>
                  </div>
                </article>
              );
            },
          )}
        </div>
      </section>



      <section className="smarttap-comparison">
        <header className="smarttap-section-heading">
          <span>
            <TrendingUp size={16} />
            The smarter difference
          </span>

          <h2>
            Traditional networking,
            <b>reimagined for growth.</b>
          </h2>

          <p>
            SmartTap replaces disconnected tools and static
            interactions with one intelligent, measurable and
            enterprise-ready experience.
          </p>
        </header>

        <div className="smarttap-comparison__table">
          <header>
            <span>Capability</span>
            <span>Traditional tools</span>
            <span>SmartTap</span>
          </header>

          {comparisonRows.map(
            ({
              label,
              traditional,
              smarttap,
            }) => (
              <article key={label}>
                <strong>{label}</strong>

                <span className="is-traditional">
                  {traditional}
                </span>

                <span className="is-smarttap">
                  <CheckCircle2 size={16} />
                  {smarttap}
                </span>
              </article>
            ),
          )}
        </div>
      </section>

      <section className="smarttap-roadmap">
        <header className="smarttap-section-heading">
          <span>
            <Zap size={16} />
            One simple growth journey
          </span>

          <h2>
            From first profile to
            <b>continuous business growth.</b>
          </h2>
        </header>

        <div className="smarttap-roadmap__grid">
          {roadmapItems.map(
            (
              {
                icon: Icon,
                title,
                description,
              },
              index,
            ) => (
              <article key={title}>
                <div className="smarttap-roadmap__number">
                  {String(index + 1).padStart(2, "0")}
                </div>

                <span className="smarttap-roadmap__icon">
                  <Icon size={23} />
                </span>

                <h3>{title}</h3>
                <p>{description}</p>

                {index < roadmapItems.length - 1 && (
                  <i>
                    <ChevronRight size={18} />
                  </i>
                )}
              </article>
            ),
          )}
        </div>
      </section>

      <section className="smarttap-brand-marquee">
        <div>
          {[
            "DIGITAL CARDS",
            "NFC",
            "DYNAMIC QR",
            "CRM",
            "ANALYTICS",
            "AIGO",
            "REPORTS",
            "CUSTOMERS",
          ].map((item) => (
            <span key={item}>
              <Sparkles size={13} />
              {item}
            </span>
          ))}
        </div>

        <div aria-hidden="true">
          {[
            "DIGITAL CARDS",
            "NFC",
            "DYNAMIC QR",
            "CRM",
            "ANALYTICS",
            "AIGO",
            "REPORTS",
            "CUSTOMERS",
          ].map((item) => (
            <span key={`clone-${item}`}>
              <Sparkles size={13} />
              {item}
            </span>
          ))}
        </div>
      </section>



      <section className="smarttap-contact" id="contact">
        <div className="smarttap-contact__copy">
          <span className="smarttap-section-label">
            <MessageCircle size={16} />
            Talk to our team
          </span>

          <h2>
            Let’s build your
            <b>next digital experience.</b>
          </h2>

          <p>
            Whether you are launching SmartTap for yourself,
            a growing team or an enterprise, our team can help
            you choose the right starting point.
          </p>

          <div className="smarttap-contact__cards">
            <article>
              <span>
                <Mail size={21} />
              </span>

              <div>
                <small>Email</small>
                <strong>admin@aigonicai.com</strong>
              </div>
            </article>

            <article>
              <span>
                <Phone size={21} />
              </span>

              <div>
                <small>Call or WhatsApp</small>
                <strong>+91 83007 91899</strong>
              </div>
            </article>
          </div>
        </div>

        <div className="smarttap-contact__panel">
          <header>
            <span>
              <Sparkles size={21} />
            </span>

            <div>
              <small>SmartTap Consultation</small>
              <strong>Book a personalized demo</strong>
            </div>
          </header>

          <p>
            See how SmartTap can support your digital identity,
            customer engagement and business intelligence goals.
          </p>

          <button
            type="button"
            onClick={openDemo}
          >
            Schedule demo
            <ArrowRight size={17} />
          </button>

          <button
            type="button"
            className="is-login"
            onClick={goToLogin}
          >
            Already have an account? Login
          </button>
        </div>
      </section>

      <section className="smarttap-launch">
        <div className="smarttap-launch__grid" />
        <div className="smarttap-launch__glow smarttap-launch__glow--one" />
        <div className="smarttap-launch__glow smarttap-launch__glow--two" />

        <div className="smarttap-launch__copy">
          <span>
            <Sparkles size={17} />
            The future is one tap away
          </span>

          <h2>
            Ready to make every
            <b>connection count?</b>
          </h2>

          <p>
            Login to SmartTap and start building premium,
            intelligent and measurable digital experiences
            for your business.
          </p>

          <div>
            <button
              type="button"
              className="smarttap-button smarttap-button--launch"
              onClick={goToLogin}
            >
              Login to SmartTap
              <ArrowRight size={19} />
            </button>

            <button
              type="button"
              className="smarttap-button smarttap-button--launch-ghost"
              onClick={goToRegister}
            >
              Create account
            </button>
          </div>
        </div>

        <div className="smarttap-launch__visual">
          <div className="smarttap-launch-card smarttap-launch-card--profile">
            <header>
              <span>AN</span>

              <div>
                <small>Professional identity</small>
                <strong>Arun N.</strong>
              </div>

              <CheckCircle2 size={18} />
            </header>

            <div>
              <button type="button">
                <MessageCircle size={16} />
                Connect
              </button>

              <button type="button">
                <QrCode size={16} />
                Share
              </button>
            </div>
          </div>

          <div className="smarttap-launch-card smarttap-launch-card--metric">
            <span>
              <TrendingUp size={21} />
            </span>

            <div>
              <small>Engagement growth</small>
              <strong>+38.4%</strong>
            </div>
          </div>

          <div className="smarttap-launch-card smarttap-launch-card--ai">
            <span>
              <Bot size={21} />
            </span>

            <div>
              <small>AiGO insight</small>
              <strong>7 hot leads ready</strong>
            </div>
          </div>

          <div className="smarttap-launch__core">
            <Wifi
              size={58}
              strokeWidth={2.5}
            />
          </div>
        </div>
      </section>



      {isDemoOpen && (
        <div
          className="smarttap-demo-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="smarttap-demo-title"
        >
          <button
            type="button"
            className="smarttap-demo-modal__backdrop"
            aria-label="Close demo form"
            onClick={closeDemo}
          />

          <section className="smarttap-demo-modal__card">
            <button
              type="button"
              className="smarttap-demo-modal__close"
              aria-label="Close demo form"
              onClick={closeDemo}
            >
              <X size={20} />
            </button>

            {!demoSubmitted ? (
              <>
                <header>
                  <span>
                    <CalendarDays size={24} />
                  </span>

                  <div>
                    <small>Personalized SmartTap Demo</small>
                    <h2 id="smarttap-demo-title">
                      See SmartTap in action.
                    </h2>
                  </div>
                </header>

                <p>
                  Share a few details and our team will contact
                  you to arrange a suitable demo time.
                </p>

                <form onSubmit={submitDemo}>
                  <label>
                    <span>Full name</span>
                    <input
                      value={demoForm.name}
                      placeholder="Enter your name"
                      onChange={(event) =>
                        setDemoForm((current) => ({
                          ...current,
                          name: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <label>
                    <span>Email address</span>
                    <input
                      type="email"
                      value={demoForm.email}
                      placeholder="you@company.com"
                      onChange={(event) =>
                        setDemoForm((current) => ({
                          ...current,
                          email: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <label>
                    <span>Company</span>
                    <input
                      value={demoForm.company}
                      placeholder="Company name"
                      onChange={(event) =>
                        setDemoForm((current) => ({
                          ...current,
                          company: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <label>
                    <span>Phone number</span>
                    <input
                      value={demoForm.phone}
                      placeholder="+91"
                      onChange={(event) =>
                        setDemoForm((current) => ({
                          ...current,
                          phone: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <button type="submit">
                    <Send size={17} />
                    Request demo
                  </button>
                </form>
              </>
            ) : (
              <div className="smarttap-demo-success">
                <span>
                  <CheckCircle2 size={36} />
                </span>

                <h2>Demo request received.</h2>

                <p>
                  Thank you, {demoForm.name}. Your request has
                  been captured in this prototype. Connect it
                  to your backend API before production launch.
                </p>

                <button
                  type="button"
                  onClick={closeDemo}
                >
                  Done
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      {showBackToTop && (
        <button
          type="button"
          className="smarttap-back-to-top"
          aria-label="Back to top"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: "smooth",
            })
          }
        >
          <ArrowUp size={19} />
        </button>
      )}

      <button
        type="button"
        className="smarttap-floating-login"
        onClick={goToLogin}
      >
        <Wifi size={18} />
        Login
      </button>

      <section className="smarttap-trust-strip">
        <article>
          <span>
            <LockKeyhole size={21} />
          </span>

          <div>
            <small>Enterprise security</small>
            <strong>Protected access</strong>
          </div>
        </article>

        <article>
          <span>
            <ShieldCheck size={21} />
          </span>

          <div>
            <small>Verified identity</small>
            <strong>Trusted profiles</strong>
          </div>
        </article>

        <article>
          <span>
            <Zap size={21} />
          </span>

          <div>
            <small>Real-time platform</small>
            <strong>Instant experiences</strong>
          </div>
        </article>

        <article>
          <span>
            <Globe2 size={21} />
          </span>

          <div>
            <small>Built for scale</small>
            <strong>Global-ready workspace</strong>
          </div>
        </article>
      </section>

      <footer className="smarttap-footer smarttap-footer--final">
        <div className="smarttap-footer__main">
          <div className="smarttap-footer__brand">
            <span className="smarttap-brand__icon">
              <Wifi
                size={24}
                strokeWidth={2.8}
              />
            </span>

            <div>
              <strong>SmartTap</strong>
              <small>Powered by AiGONIC</small>
            </div>
          </div>

          <p>
            Intelligent digital connections for modern
            professionals, teams and enterprises.
          </p>

          <nav>
            <button type="button" onClick={goToLogin}>
              Login
            </button>

            <button type="button" onClick={goToRegister}>
              Register
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("platform")}
            >
              Platform
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("faq")}
            >
              FAQ
            </button>
          </nav>
        </div>

        <div className="smarttap-footer__bottom">
          <span>
            <Mail size={15} />
            admin@aigonicai.com
          </span>

          <small>
            © 2026 AiGONIC Innovations Pvt. Ltd. All rights reserved.
            SmartTap is an AiGONIC product.
          </small>
        </div>
      </footer>

    </main>
  );
}