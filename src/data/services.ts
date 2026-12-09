/**
 * Freelance offer (option A, 2026-12-09): a /services page, a "Services"
 * link in the header and a call to action on the home page.
 * Everything stays hidden (no link, `noindex`, out of the sitemap) until at
 * least one service is listed here AND a contact channel (email or WhatsApp,
 * src/config/site.ts) is filled in.
 */
import { site } from "../config/site";

export type Service = {
  /** Short name of the service, e.g. "ROS 2 integration". */
  title: string;
  /** One or two sentences: what the client gets. */
  description: string;
  /** Optional concrete examples or deliverables (short phrases). */
  examples?: string[];
};

// Validated by Diren on 2026-12-09 (wording to be reviewed by him).
export const services: Service[] = [
  {
    title: "ROS 2 integration",
    description:
      "I get your robot running under ROS 2: hardware drivers, nodes, ros2_control and commissioning on the real robot.",
    examples: ["Drivers", "ROS 2 nodes", "ros2_control", "Commissioning"],
  },
  {
    title: "Embedded software & C++",
    description:
      "C++ software that talks to your boards: serial communication, drivers and ports of existing libraries.",
    examples: ["Serial protocols", "C++ drivers", "Library porting"],
  },
  {
    title: "Robot prototyping",
    description:
      "From the idea to a robot that works: mechanics, electronics and software brought together.",
    examples: ["Mechanics", "Electronics", "Software"],
  },
  {
    title: "AI for robotics",
    description:
      "Trained AI models running on real robots: ONNX policy inference integrated into ROS 2 and deployed on embedded boards.",
    examples: ["ONNX inference", "ROS 2 integration", "Jetson · Raspberry Pi"],
  },
  {
    title: "Robotics training & workshops",
    description:
      "Hands-on robotics workshops and training for schools, students and teams.",
    examples: ["Workshops", "Training"],
  },
];

/** Who the offer is for (Diren, 2026-12-09: national and international). */
export const servicesArea = "Clients in Benin and worldwide";

/** Digits only of the WhatsApp number, for wa.me links. */
export const whatsappDigits = site.links.whatsapp.replace(/\D/g, "");

/** wa.me link with a pre-filled first message. */
export function whatsappLink(message: string): string {
  return `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`;
}

/** True when the offer can be shown: services + a way to reach Diren. */
export const servicesReady =
  services.length > 0 && (site.links.email !== "" || whatsappDigits !== "");
