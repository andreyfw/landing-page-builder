// ============================================================
// Landing Page Builder - Shared Type Definitions
// ============================================================

// --- User & Auth ---

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface AuthToken {
  token: string;
  user: User;
}

// --- Image Config ---

export interface ImageConfig {
  src: string; // base64 data URL or external URL
  alt: string;
  width?: number;
  height?: number;
  recommendedWidth?: number;
  recommendedHeight?: number;
  aspectRatio?: string; // e.g. "16:9", "1:1"
}

// --- CTA Action Types ---

export type CTAActionType = 'scroll-to-section' | 'open-checkout' | 'open-url' | 'open-modal' | 'scroll-to-offer';

export interface CTAConfig {
  text: string;
  url: string;
  actionType: CTAActionType;
  targetSection?: string;
}

// --- Date Bar Config ---

export type DateBarMode = 'auto' | 'manual' | 'hidden';

export interface TopOfferBarConfig {
  text: string;
  dateMode: DateBarMode;
  manualDate?: string; // DD/MM/AAAA format
  visible: boolean;
}

// --- Section Types ---

export interface HeroSection {
  type: 'hero';
  productBadge: string;
  headline: string;
  subheadline: string;
  deliveryText: string;
  cta: CTAConfig;
  alignment?: 'left' | 'center' | 'right';
  backgroundImage?: ImageConfig;
  heroImage?: ImageConfig;
  // Legacy compat
  ctaText?: string;
  ctaUrl?: string;
}

export interface ProductMockupSection {
  type: 'productMockup';
  image: ImageConfig | null;
  visible: boolean;
}

export interface ProductPreviewSection {
  type: 'productPreview';
  previewHeadline: string;
  previewSubheadline: string;
  visible: boolean;
}

export interface CarouselConfig {
  autoplay: boolean;
  loop: boolean;
  speed: 'lenta' | 'normal' | 'rapida';
  drag: boolean;
  lightbox: boolean;
}

export interface CarouselItem {
  image: ImageConfig;
  caption?: string;
}

export interface CarouselSection {
  type: 'carousel';
  title?: string;
  items: CarouselItem[];
  config: CarouselConfig;
  visible: boolean;
}

export interface BonusItem {
  id: string;
  image: ImageConfig | null;
  badge: string;
  name: string;
  title: string;
  description: string;
  oldPrice: string;
  currentPrice: string;
}

export interface BonusesSection {
  type: 'bonuses';
  title: string;
  subtitle?: string;
  items: BonusItem[];
  visible: boolean;
}

export interface BenefitItem {
  id: string;
  icon?: string;
  title: string;
  description: string;
  image?: ImageConfig;
}

export interface BenefitsSection {
  type: 'benefits';
  headline: string;
  subtitle?: string;
  items: BenefitItem[];
  visible: boolean;
}

export interface PainPoint {
  id: string;
  icon?: string;
  title: string;
  description: string;
}

export interface PainSection {
  type: 'pain';
  painHeadline: string;
  painSubheadline: string;
  items: PainPoint[];
  visible: boolean;
}

export interface PricingPlan {
  name: string;
  oldPrice: string;
  currentPrice: string;
  features: string[];
  cta: CTAConfig;
  highlighted: boolean;
}

export interface PricingSection {
  type: 'pricing';
  offerHeadline: string;
  subtitle?: string;
  currency: string;
  basicPlan: PricingPlan;
  premiumPlan: PricingPlan;
  visible: boolean;
  // Legacy compat
  title?: string;
  tiers?: PricingTier[];
}

export interface PricingTier {
  name: string;
  price: string;
  period?: string;
  features: string[];
  ctaText: string;
  ctaUrl: string;
  highlighted?: boolean;
}

export interface GuaranteeSection {
  type: 'guarantee';
  title: string;
  days: number;
  description: string;
  icon?: string;
  image?: ImageConfig;
  visible: boolean;
  // Legacy compat
  duration?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  description: string;
  content: string;
  stars: number;
  avatar?: ImageConfig;
  // Legacy compat
  role?: string;
  company?: string;
  rating?: number;
}

export interface TestimonialsSection {
  type: 'testimonials';
  title: string;
  subtitle?: string;
  items: Testimonial[];
  visible: boolean;
}

export interface StepItem {
  id: string;
  number?: number;
  title: string;
  description: string;
  image?: ImageConfig;
}

export interface StepsSection {
  type: 'steps';
  title: string;
  subtitle?: string;
  items: StepItem[];
  visible: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqSection {
  type: 'faq';
  title: string;
  subtitle?: string;
  items: FaqItem[];
  visible: boolean;
}

export interface FooterSection {
  type: 'footer';
  text: string;
  links: { label: string; url: string }[];
  companyName?: string;
  copyright?: string;
  socialLinks?: { platform: string; url: string }[];
  visible: boolean;
}

export interface UpgradeModalSection {
  type: 'upgradeModal';
  enabled: boolean;
  title: string;
  subheadline: string;
  image: ImageConfig | null;
  planName: string;
  oldPrice: string;
  currentPrice: string;
  benefits: string[];
  cta: CTAConfig;
  refuseLinkText: string;
  visible: boolean;
  // Legacy compat
  description?: string;
  ctaText?: string;
  ctaUrl?: string;
  countdown?: number;
}

export interface ImagesSection {
  type: 'images';
  title?: string;
  items: ImageConfig[];
  layout?: 'grid' | 'masonry' | 'row';
}

export interface SeoConfig {
  title: string;
  description: string;
  slug: string;
  keywords?: string[];
  ogImage?: ImageConfig;
  socialImage?: ImageConfig | null;
}

// --- Section Visibility & Order ---

export interface SectionOrder {
  id: string;
  visible: boolean;
}

// --- Union type of all sections ---

export type Section =
  | HeroSection
  | BenefitsSection
  | PainSection
  | BonusesSection
  | PricingSection
  | GuaranteeSection
  | TestimonialsSection
  | StepsSection
  | FaqSection
  | FooterSection
  | UpgradeModalSection
  | CarouselSection
  | ImagesSection
  | ProductMockupSection
  | ProductPreviewSection;

// --- Project Content ---

export interface ProjectContent {
  topOfferBar?: TopOfferBarConfig;
  hero?: HeroSection;
  productMockup?: ProductMockupSection;
  productPreview?: ProductPreviewSection;
  carousel?: CarouselSection;
  benefits?: BenefitsSection;
  pain?: PainSection;
  bonuses?: BonusesSection;
  pricing?: PricingSection;
  guarantee?: GuaranteeSection;
  testimonials?: TestimonialsSection;
  steps?: StepsSection;
  faq?: FaqSection;
  footer?: FooterSection;
  upgradeModal?: UpgradeModalSection;
  images?: ImagesSection;
  seo?: SeoConfig;
  sectionOrder: SectionOrder[];
  sections: Section[]; // ordered list for rendering
}

// --- Project ---

export interface Project {
  id: string;
  userId: string;
  name: string;
  slug: string;
  content: ProjectContent;
  published: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  thumbnail?: string; // base64
}

// --- Editor State ---

export interface EditorState {
  selectedSection: string | null; // section type or index
  selectedElement: string | null; // element identifier within section
  previewWidth: number;
  isDragging: boolean;
  dragSource: string | null;
  dragTarget: string | null;
}

// --- History (Undo/Redo) ---

export interface HistoryEntry {
  timestamp: number;
  action: string;
  previousState: ProjectContent;
  currentState: ProjectContent;
}

// --- App State (Store) ---

export interface AppState {
  currentUser: User | null;
  projects: Project[];
  currentProject: Project | null;
  editorState: EditorState;
  history: HistoryEntry[];
  historyIndex: number;
  ui: {
    saving: boolean;
    loading: boolean;
    error: string | null;
    notification: string | null;
    sidebarOpen: boolean;
    propertiesOpen: boolean;
    modalOpen: string | null;
  };
}

// --- API Types ---

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}
