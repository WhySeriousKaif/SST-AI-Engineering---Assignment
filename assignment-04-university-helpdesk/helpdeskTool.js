import { tool } from "@langchain/core/tools";
import { z } from "zod";

// Fictional university data from assignment starter data
const universityInformation = [
  { topic: "attendance", information: "Students must maintain a minimum attendance of 75%." },
  { topic: "examination", information: "End-term examinations begin on December 15." },
  { topic: "fees", information: "The semester fee payment deadline is December 5." },
  { topic: "library", information: "The library is open from 8 AM to 10 PM." },
  { topic: "assignments", information: "Late submissions carry a penalty of 10% per day." },
  { topic: "scholarship", information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship." },
];

// Normalize common singular/plural or shorthand variations to canonical topics
const TOPIC_ALIASES = {
  exam: "examination",
  exams: "examination",
  fee: "fees",
  assignment: "assignments",
  scholarships: "scholarship",
};

// Pure JS lookup function (deterministic, testable without AI)
export function findUniversityInformation(rawTopic) {
  if (typeof rawTopic !== "string") {
    return { found: false, topic: "", message: "Invalid topic type." };
  }

  const normalized = rawTopic.trim().toLowerCase();
  if (!normalized) {
    return { found: false, topic: "", message: "Topic cannot be empty." };
  }

  const canonicalTopic = TOPIC_ALIASES[normalized] || normalized;

  const match = universityInformation.find(
    (entry) => entry.topic.toLowerCase() === canonicalTopic
  );

  if (!match) {
    return {
      found: false,
      topic: normalized,
      message: `No university information found for topic '${normalized}'.`,
    };
  }

  return {
    found: true,
    topic: match.topic,
    information: match.information,
  };
}

// Wrap lookup as a LangChain custom tool with Zod validation
export const getUniversityInformationTool = tool(
  async (input) => {
    console.log("Custom Tool Called [get_university_information]:", input);
    const result = findUniversityInformation(input.topic);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description:
      "Retrieve official university policy or schedule information for a single topic. Available topics: attendance, examination, fees, library, assignments, scholarship.",
    schema: z.object({
      topic: z
        .string()
        .trim()
        .min(1)
        .describe(
          "The university topic to look up (e.g., attendance, examination, fees, library, assignments, scholarship)"
        ),
    }),
  }
);