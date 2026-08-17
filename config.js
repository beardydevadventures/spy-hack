/* Edit this file to customise the mission. */
window.gameConfig = {
  agentName: "NIGHTHAWK",
  missionTitle: "OPERATION LOCKBOX",
  timerMinutes: 15,
  sequenceLength: 4,
  allowRepeatedColours: false,
  availableColours: [
    { id: "red", label: "Crimson", hex: "#ff4d5a" },
    { id: "blue", label: "Cobalt", hex: "#4797ff" },
    { id: "green", label: "Emerald", hex: "#35d07f" },
    { id: "yellow", label: "Solar", hex: "#f3c94d" },
    { id: "purple", label: "Violet", hex: "#aa72ff" },
    { id: "orange", label: "Ember", hex: "#ff8a45" }
  ],
  colourSequence: ["purple", "blue", "green", "yellow"],
  hints: [
    "The colours are hiding in plain sight.",
    "Think about what you saw before scanning the code.",
    "Inspect the object containing this mission carefully."
  ],
  authenticationQuestion: "What did Matt call the incident at [PLACEHOLDER]?",
  authenticationAnswers: ["placeholder", "the placeholder"],
  unlockCode: ["7", "4", "2", "9"],
  copy: {
    channelLabel: "ENCRYPTED CHANNEL ACTIVE",
    intro: "A secure container has been intercepted. Recover the access sequence before the security window closes.",
    puzzleInstructions: "Build a four-signal sequence. Feedback identifies correct signals and exact positions without exposing their locations.",
    reward: "Use this code to unlock the container. Your mission continues inside.",
    wrongAnswer: "AUTHENTICATION FAILED — THAT IS NOT HOW THE FILE REMEMBERS IT."
  }
};
