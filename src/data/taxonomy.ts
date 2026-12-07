/**
 * Centralized vocabulary for project metadata (spec §6.2, §7.1).
 * A project can only use values listed here, so spelling stays consistent
 * everywhere ("ROS 2", never "ROS2" or "ros2"). The build fails on any
 * value that is not in these lists.
 *
 * Edit freely: add a skill here first, then use it in a project.
 * Order matters for display only.
 */

/** Project categories, used by the /projects filters. */
export const categories = {
  robotics: "Robotics",
  embedded: "Embedded",
  electronics: "Electronics",
  software: "Software",
  control: "Control",
  "math-simulation": "Math & Simulation",
} as const;

export type Category = keyof typeof categories;
export const categoryIds = Object.keys(categories) as [Category, ...Category[]];

/**
 * Skills shown as badges, grouped for the About page (spec §5.5). This is a
 * vocabulary, not a claim: a skill is only displayed once a published
 * project uses it.
 */
export const skillGroups = {
  Languages: ["C", "C++", "Python", "TypeScript", "Rust", "MATLAB"],
  "Robotics & software": [
    "ROS 2",
    "Gazebo",
    "OpenCV",
    "Computer vision",
    "Machine learning",
    "PyTorch",
    "Linux",
    "Docker",
    "Git",
  ],
  Embedded: [
    "STM32",
    "ESP32",
    "Arduino",
    "FreeRTOS",
    "Embedded C",
    "UART",
    "I2C",
    "SPI",
    "CAN",
  ],
  Electronics: ["KiCad", "PCB design", "Circuit design", "Soldering"],
  "Control & simulation": [
    "PID control",
    "State-space control",
    "Kalman filter",
    "Kinematics",
    "Simulink",
  ],
  Mechanical: ["CAD", "SolidWorks", "Fusion 360", "3D printing"],
} as const;

/**
 * One colour per skill family, for badges (dark background). Each passes
 * WCAG AA (≥ 7:1) on the page background and on panels.
 */
export const skillGroupColors: Record<keyof typeof skillGroups, string> = {
  Languages: "#7ab0ff",
  "Robotics & software": "#b39dff",
  Embedded: "#4fd1c5",
  Electronics: "#fbbf24",
  "Control & simulation": "#f9a8d4",
  Mechanical: "#fdba74",
};

/** Colour of a skill's family (see skillGroupColors). */
export function skillColor(skill: Skill): string {
  for (const [group, list] of Object.entries(skillGroups)) {
    if ((list as readonly string[]).includes(skill)) {
      return skillGroupColors[group as keyof typeof skillGroups];
    }
  }
  return "#8e9aac";
}

export const skills = Object.values(skillGroups).flat() as [Skill, ...Skill[]];

export type Skill = (typeof skillGroups)[keyof typeof skillGroups][number];

/** Kinds of entries on the /experience page, used by its filters. */
export const experienceTypeLabels = {
  internship: "Internship",
  hackathon: "Hackathon",
  competition: "Competition",
  event: "Event",
} as const;

export type ExperienceType = keyof typeof experienceTypeLabels;
export const experienceTypes = Object.keys(experienceTypeLabels) as [
  ExperienceType,
  ...ExperienceType[],
];
