export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  description: string;
  imageSrc?: string;
  imageAlt?: string;
  imageVariant?: "photo" | "logo" | "logoLight" | "brandFill" | "wordmark";
  brandText?: string;
  websiteUrl?: string;
  linkedInUrl?: string;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "Cinemora became an extension of my podcast studio. They managed social content across our client projects, handled the complete post-production workflow, and supported clients with day-to-day content strategy. Their work helped us improve delivery, stay consistent, and build stronger systems for podcast growth.",
    name: "Alycia Chapman",
    role: "Podcast Studio Founder",
    description: "Post-production · Social media management · Podcast growth",
    imageSrc: "/images/clients/Alycia.jpg",
    linkedInUrl: "https://www.linkedin.com/in/alycia-chapman-9483294b/",
    imageAlt: "Alycia Chapman, podcast studio founder",
  },
  {
    quote:
      "Cinemora edited all of our social listing-shoot videos and shaped them into consistent, sales-focused content. Every property was presented more effectively across social media, and the videos helped us generate solid sales while building a stronger, more recognizable presence online.",
    name: "Hodderborg",
    role: "Real Estate Agency",
    description: "Property video editing · Social content · Sales support",
    imageSrc: "/images/clients/Hodderborg.png",
    imageAlt: "Hodderborg",
    imageVariant: "logo",
    websiteUrl: "https://hodderborg.com.au/",
  },
  {
    quote:
      "Iqrar and the Cinemora team produce the content for my personal brand. I show up, talk through what I am working on, and the posts and clips come back sounding like me — without me having to sit down and make them.",
    name: "Skylar Alexis",
    role: "Co-Founder, Collegare Talent",
    description: "Personal brand content · Short-form video · Content systems",
    imageSrc: "/images/clients/Skylar-Alexis.jpg",
    imageAlt: "Skylar Alexis, co-founder of Collegare Talent",
    websiteUrl: "https://linktr.ee/collegaretalent",
    linkedInUrl: "https://www.linkedin.com/in/skylaralexis",
  },
  {
    quote:
      "Cinemora brought our family pottery studio online with a website that makes it easier to share our story, present handmade collections, sell work, and promote pottery classes. The experience connects decades of craftsmanship with a modern customer journey.",
    name: "Otis Pottery",
    role: "Family-Owned Pottery Studio",
    description: "Ecommerce web development · Product discovery · Class bookings",
    imageSrc: "/images/clients/Otis-Pottery.png",
    imageAlt: "Otis Pottery studio and logo",
    imageVariant: "brandFill",
    websiteUrl: "https://otispottery.net/",
  },
];
