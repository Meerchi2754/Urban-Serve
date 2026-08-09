// Dynamic category-based questions for Smart Service Brief

export interface CategoryQuestion {
  step: 'space' | 'requirements' | 'history' | 'outcome';
  type: 'single-choice' | 'multi-choice' | 'text';
  question: string;
  options?: Array<{
    id: string;
    label: string;
    description?: string;
    icon?: string;
  }>;
}

export interface CategoryQuestions {
  [categorySlug: string]: {
    spaceQuestion: CategoryQuestion;
    requirementsQuestion: CategoryQuestion;
    historyQuestion: CategoryQuestion;
    outcomeQuestion: CategoryQuestion;
  };
}

// Default questions for cleaning services
const cleaningQuestions = {
  spaceQuestion: {
    step: 'space' as const,
    type: 'single-choice' as const,
    question: 'What is the size of the area to be cleaned?',
    options: [
      { id: 'small', label: 'Small', description: 'Up to 500 sq ft', icon: 'Home' },
      { id: 'medium', label: 'Medium', description: '500 - 1000 sq ft', icon: 'Building' },
      { id: 'large', label: 'Large', description: '1000 - 2000 sq ft', icon: 'Building2' },
      { id: 'extra-large', label: 'Extra Large', description: 'Over 2000 sq ft', icon: 'Warehouse' },
    ],
  },
  requirementsQuestion: {
    step: 'requirements' as const,
    type: 'multi-choice' as const,
    question: 'Any specific requirements or conditions?',
    options: [
      { id: 'pet-hair', label: 'Pet Hair', description: 'Pets in the house' },
      { id: 'heavy-stains', label: 'Heavy Stains', description: 'Stubborn stains present' },
      { id: 'high-dust', label: 'High Dust', description: 'Dusty environment' },
      { id: 'delicate-materials', label: 'Delicate Materials', description: 'Special care needed' },
      { id: 'outdoor-area', label: 'Outdoor Area', description: 'Balcony, terrace, garden' },
      { id: 'mold-mildew', label: 'Mold/Mildew', description: 'Moisture issues' },
    ],
  },
  historyQuestion: {
    step: 'history' as const,
    type: 'single-choice' as const,
    question: 'When was the last professional cleaning?',
    options: [
      { id: 'never', label: 'Never', description: 'First time professional cleaning' },
      { id: 'recent', label: 'Within last month', description: 'Regular maintenance' },
      { id: 'few-months', label: '1-3 months ago', description: 'Periodic cleaning' },
      { id: 'long-time', label: 'More than 3 months', description: 'Deep cleaning needed' },
    ],
  },
  outcomeQuestion: {
    step: 'outcome' as const,
    type: 'single-choice' as const,
    question: 'What level of service do you need?',
    options: [
      { id: 'quick-refresh', label: 'Quick Refresh', description: 'Light cleaning and tidying up' },
      { id: 'standard-clean', label: 'Standard Clean', description: 'Thorough cleaning of all areas' },
      { id: 'deep-hygiene', label: 'Deep Hygiene', description: 'Intensive deep cleaning and sanitization' },
    ],
  },
};

// AC Service questions
const acServiceQuestions = {
  spaceQuestion: {
    step: 'space' as const,
    type: 'single-choice' as const,
    question: 'How many AC units need servicing?',
    options: [
      { id: '1-unit', label: '1 Unit', description: 'Single AC', icon: 'Wind' },
      { id: '2-units', label: '2 Units', description: 'Two ACs', icon: 'Wind' },
      { id: '3-units', label: '3 Units', description: 'Three ACs', icon: 'Wind' },
      { id: '4-plus', label: '4+ Units', description: 'Four or more ACs', icon: 'Wind' },
    ],
  },
  requirementsQuestion: {
    step: 'requirements' as const,
    type: 'multi-choice' as const,
    question: 'What issues are you experiencing?',
    options: [
      { id: 'not-cooling', label: 'Not Cooling', description: 'AC not cooling properly' },
      { id: 'water-leakage', label: 'Water Leakage', description: 'Water dripping from unit' },
      { id: 'strange-noise', label: 'Strange Noise', description: 'Unusual sounds' },
      { id: 'bad-smell', label: 'Bad Smell', description: 'Unpleasant odor' },
      { id: 'high-power', label: 'High Power Consumption', description: 'Increased electricity bill' },
      { id: 'remote-issue', label: 'Remote Not Working', description: 'Remote control problems' },
    ],
  },
  historyQuestion: {
    step: 'history' as const,
    type: 'single-choice' as const,
    question: 'When was the last AC service?',
    options: [
      { id: 'never', label: 'Never Serviced', description: 'First time service' },
      { id: 'recent', label: 'Within 3 months', description: 'Recent service' },
      { id: 'few-months', label: '3-6 months ago', description: 'Regular maintenance' },
      { id: 'long-time', label: 'More than 6 months', description: 'Overdue service' },
    ],
  },
  outcomeQuestion: {
    step: 'outcome' as const,
    type: 'single-choice' as const,
    question: 'What type of service do you need?',
    options: [
      { id: 'basic-service', label: 'Basic Service', description: 'Filter cleaning and gas check' },
      { id: 'deep-service', label: 'Deep Service', description: 'Complete cleaning and maintenance' },
      { id: 'repair', label: 'Repair', description: 'Fix specific issues' },
    ],
  },
};

// Plumbing questions
const plumbingQuestions = {
  spaceQuestion: {
    step: 'space' as const,
    type: 'single-choice' as const,
    question: 'Where is the plumbing issue located?',
    options: [
      { id: 'bathroom', label: 'Bathroom', description: 'Toilet, sink, shower', icon: 'Droplet' },
      { id: 'kitchen', label: 'Kitchen', description: 'Sink, dishwasher', icon: 'Droplet' },
      { id: 'multiple', label: 'Multiple Areas', description: 'Multiple locations', icon: 'Droplet' },
      { id: 'outdoor', label: 'Outdoor', description: 'Garden, external pipes', icon: 'Droplet' },
    ],
  },
  requirementsQuestion: {
    step: 'requirements' as const,
    type: 'multi-choice' as const,
    question: 'What plumbing issues do you have?',
    options: [
      { id: 'leakage', label: 'Leakage', description: 'Water leaking from pipes' },
      { id: 'blockage', label: 'Blockage', description: 'Clogged drain or toilet' },
      { id: 'low-pressure', label: 'Low Pressure', description: 'Weak water flow' },
      { id: 'no-water', label: 'No Water', description: 'Complete water stoppage' },
      { id: 'installation', label: 'Installation', description: 'New fixture installation' },
      { id: 'repair', label: 'Repair', description: 'Fix broken fixtures' },
    ],
  },
  historyQuestion: {
    step: 'history' as const,
    type: 'single-choice' as const,
    question: 'How urgent is this issue?',
    options: [
      { id: 'emergency', label: 'Emergency', description: 'Immediate attention needed' },
      { id: 'urgent', label: 'Urgent', description: 'Within 24 hours' },
      { id: 'soon', label: 'Soon', description: 'Within a few days' },
      { id: 'planned', label: 'Planned', description: 'Scheduled maintenance' },
    ],
  },
  outcomeQuestion: {
    step: 'outcome' as const,
    type: 'single-choice' as const,
    question: 'What type of service do you need?',
    options: [
      { id: 'quick-fix', label: 'Quick Fix', description: 'Minor repair or adjustment' },
      { id: 'standard-repair', label: 'Standard Repair', description: 'Replace parts or fixtures' },
      { id: 'major-work', label: 'Major Work', description: 'Extensive plumbing work' },
    ],
  },
};

// Electrical questions
const electricalQuestions = {
  spaceQuestion: {
    step: 'space' as const,
    type: 'single-choice' as const,
    question: 'What type of electrical work is needed?',
    options: [
      { id: 'single-point', label: 'Single Point', description: 'One switch/socket', icon: 'Zap' },
      { id: 'room', label: 'Single Room', description: 'One room wiring', icon: 'Zap' },
      { id: 'multiple-rooms', label: 'Multiple Rooms', description: 'Several rooms', icon: 'Zap' },
      { id: 'full-house', label: 'Full House', description: 'Complete house wiring', icon: 'Zap' },
    ],
  },
  requirementsQuestion: {
    step: 'requirements' as const,
    type: 'multi-choice' as const,
    question: 'What electrical issues do you have?',
    options: [
      { id: 'no-power', label: 'No Power', description: 'Power outage in area' },
      { id: 'short-circuit', label: 'Short Circuit', description: 'Tripping issues' },
      { id: 'flickering', label: 'Flickering Lights', description: 'Unstable lighting' },
      { id: 'socket-issue', label: 'Socket Not Working', description: 'Dead outlets' },
      { id: 'installation', label: 'New Installation', description: 'Install new fixtures' },
      { id: 'wiring', label: 'Wiring Issue', description: 'Exposed or damaged wires' },
    ],
  },
  historyQuestion: {
    step: 'history' as const,
    type: 'single-choice' as const,
    question: 'How urgent is this issue?',
    options: [
      { id: 'emergency', label: 'Emergency', description: 'Safety hazard - immediate' },
      { id: 'urgent', label: 'Urgent', description: 'Within 24 hours' },
      { id: 'soon', label: 'Soon', description: 'Within a few days' },
      { id: 'planned', label: 'Planned', description: 'Scheduled work' },
    ],
  },
  outcomeQuestion: {
    step: 'outcome' as const,
    type: 'single-choice' as const,
    question: 'What type of service do you need?',
    options: [
      { id: 'inspection', label: 'Inspection', description: 'Check and diagnose' },
      { id: 'repair', label: 'Repair', description: 'Fix existing issues' },
      { id: 'installation', label: 'Installation', description: 'Install new components' },
    ],
  },
};

// Appliance Repair questions
const applianceRepairQuestions = {
  spaceQuestion: {
    step: 'space' as const,
    type: 'single-choice' as const,
    question: 'What type of appliance needs repair?',
    options: [
      { id: 'refrigerator', label: 'Refrigerator', description: 'Fridge or freezer', icon: 'Refrigerator' },
      { id: 'washing-machine', label: 'Washing Machine', description: 'Washer or dryer', icon: 'WashingMachine' },
      { id: 'microwave', label: 'Microwave', description: 'Microwave oven', icon: 'Microwave' },
      { id: 'tv', label: 'Television', description: 'TV or monitor', icon: 'Tv' },
      { id: 'other', label: 'Other Appliance', description: 'Other electronic device', icon: 'Wrench' },
    ],
  },
  requirementsQuestion: {
    step: 'requirements' as const,
    type: 'multi-choice' as const,
    question: 'What issues are you experiencing?',
    options: [
      { id: 'not-working', label: 'Not Working', description: 'Appliance won\'t turn on' },
      { id: 'strange-noise', label: 'Strange Noise', description: 'Unusual sounds' },
      { id: 'poor-performance', label: 'Poor Performance', description: 'Not functioning properly' },
      { id: 'leakage', label: 'Leakage', description: 'Water or fluid leaking' },
      { id: 'overheating', label: 'Overheating', description: 'Gets too hot' },
      { id: 'error-code', label: 'Error Code', description: 'Displaying error message' },
    ],
  },
  historyQuestion: {
    step: 'history' as const,
    type: 'single-choice' as const,
    question: 'When did the problem start?',
    options: [
      { id: 'today', label: 'Today', description: 'Just started having issues' },
      { id: 'few-days', label: 'Few Days Ago', description: 'Recent problem' },
      { id: 'few-weeks', label: 'Few Weeks Ago', description: 'Ongoing issue' },
      { id: 'long-time', label: 'Long Time', description: 'Persistent problem' },
    ],
  },
  outcomeQuestion: {
    step: 'outcome' as const,
    type: 'single-choice' as const,
    question: 'What type of service do you need?',
    options: [
      { id: 'diagnosis', label: 'Diagnosis', description: 'Identify the problem' },
      { id: 'repair', label: 'Repair', description: 'Fix the appliance' },
      { id: 'maintenance', label: 'Maintenance', description: 'Preventive service' },
    ],
  },
};

// Carpentry questions
const carpentryQuestions = {
  spaceQuestion: {
    step: 'space' as const,
    type: 'single-choice' as const,
    question: 'What type of carpentry work is needed?',
    options: [
      { id: 'furniture', label: 'Furniture', description: 'Repair or build furniture', icon: 'Armchair' },
      { id: 'door-window', label: 'Door/Window', description: 'Door or window work', icon: 'DoorOpen' },
      { id: 'cabinet', label: 'Cabinet', description: 'Kitchen or storage cabinets', icon: 'Box' },
      { id: 'custom', label: 'Custom Work', description: 'Custom carpentry project', icon: 'Hammer' },
    ],
  },
  requirementsQuestion: {
    step: 'requirements' as const,
    type: 'multi-choice' as const,
    question: 'What work needs to be done?',
    options: [
      { id: 'repair', label: 'Repair', description: 'Fix broken items' },
      { id: 'installation', label: 'Installation', description: 'Install new items' },
      { id: 'modification', label: 'Modification', description: 'Modify existing items' },
      { id: 'polishing', label: 'Polishing', description: 'Polish or refinish' },
      { id: 'assembly', label: 'Assembly', description: 'Assemble furniture' },
      { id: 'custom-build', label: 'Custom Build', description: 'Build from scratch' },
    ],
  },
  historyQuestion: {
    step: 'history' as const,
    type: 'single-choice' as const,
    question: 'How urgent is this work?',
    options: [
      { id: 'urgent', label: 'Urgent', description: 'Within 1-2 days' },
      { id: 'soon', label: 'Soon', description: 'Within a week' },
      { id: 'flexible', label: 'Flexible', description: 'No rush' },
      { id: 'planned', label: 'Planned Project', description: 'Scheduled work' },
    ],
  },
  outcomeQuestion: {
    step: 'outcome' as const,
    type: 'single-choice' as const,
    question: 'What is the scope of work?',
    options: [
      { id: 'minor', label: 'Minor Work', description: 'Small repairs or adjustments' },
      { id: 'moderate', label: 'Moderate Work', description: 'Standard carpentry work' },
      { id: 'major', label: 'Major Work', description: 'Extensive carpentry project' },
    ],
  },
};

// Painting questions
const paintingQuestions = {
  spaceQuestion: {
    step: 'space' as const,
    type: 'single-choice' as const,
    question: 'What area needs painting?',
    options: [
      { id: 'single-room', label: 'Single Room', description: 'One room', icon: 'Home' },
      { id: 'multiple-rooms', label: 'Multiple Rooms', description: '2-3 rooms', icon: 'Building' },
      { id: 'full-house', label: 'Full House', description: 'Entire house', icon: 'Building2' },
      { id: 'exterior', label: 'Exterior', description: 'Outside walls', icon: 'Warehouse' },
    ],
  },
  requirementsQuestion: {
    step: 'requirements' as const,
    type: 'multi-choice' as const,
    question: 'What painting services do you need?',
    options: [
      { id: 'wall-painting', label: 'Wall Painting', description: 'Paint walls' },
      { id: 'ceiling', label: 'Ceiling', description: 'Paint ceiling' },
      { id: 'door-window', label: 'Door/Window', description: 'Paint doors and windows' },
      { id: 'texture', label: 'Texture', description: 'Textured finish' },
      { id: 'waterproofing', label: 'Waterproofing', description: 'Waterproof coating' },
      { id: 'wall-prep', label: 'Wall Preparation', description: 'Putty and sanding' },
    ],
  },
  historyQuestion: {
    step: 'history' as const,
    type: 'single-choice' as const,
    question: 'When was the last painting done?',
    options: [
      { id: 'never', label: 'Never', description: 'New construction' },
      { id: 'recent', label: '1-2 years ago', description: 'Recent painting' },
      { id: 'few-years', label: '3-5 years ago', description: 'Few years old' },
      { id: 'old', label: 'More than 5 years', description: 'Old paint' },
    ],
  },
  outcomeQuestion: {
    step: 'outcome' as const,
    type: 'single-choice' as const,
    question: 'What type of finish do you want?',
    options: [
      { id: 'basic', label: 'Basic', description: 'Standard paint finish' },
      { id: 'premium', label: 'Premium', description: 'High-quality finish' },
      { id: 'luxury', label: 'Luxury', description: 'Premium brands and finish' },
    ],
  },
};

// Pest Control questions
const pestControlQuestions = {
  spaceQuestion: {
    step: 'space' as const,
    type: 'single-choice' as const,
    question: 'What is the size of the area?',
    options: [
      { id: 'small', label: 'Small', description: 'Up to 500 sq ft', icon: 'Home' },
      { id: 'medium', label: 'Medium', description: '500 - 1000 sq ft', icon: 'Building' },
      { id: 'large', label: 'Large', description: '1000 - 2000 sq ft', icon: 'Building2' },
      { id: 'extra-large', label: 'Extra Large', description: 'Over 2000 sq ft', icon: 'Warehouse' },
    ],
  },
  requirementsQuestion: {
    step: 'requirements' as const,
    type: 'multi-choice' as const,
    question: 'What type of pest problem do you have?',
    options: [
      { id: 'cockroaches', label: 'Cockroaches', description: 'Cockroach infestation' },
      { id: 'ants', label: 'Ants', description: 'Ant problem' },
      { id: 'mosquitoes', label: 'Mosquitoes', description: 'Mosquito control' },
      { id: 'termites', label: 'Termites', description: 'Termite treatment' },
      { id: 'rodents', label: 'Rodents', description: 'Rats or mice' },
      { id: 'bedbugs', label: 'Bed Bugs', description: 'Bed bug treatment' },
    ],
  },
  historyQuestion: {
    step: 'history' as const,
    type: 'single-choice' as const,
    question: 'How severe is the infestation?',
    options: [
      { id: 'mild', label: 'Mild', description: 'Occasional sightings' },
      { id: 'moderate', label: 'Moderate', description: 'Regular sightings' },
      { id: 'severe', label: 'Severe', description: 'Heavy infestation' },
      { id: 'prevention', label: 'Prevention', description: 'Preventive treatment' },
    ],
  },
  outcomeQuestion: {
    step: 'outcome' as const,
    type: 'single-choice' as const,
    question: 'What type of treatment do you need?',
    options: [
      { id: 'general', label: 'General Treatment', description: 'Standard pest control' },
      { id: 'intensive', label: 'Intensive Treatment', description: 'Deep pest control' },
      { id: 'eco-friendly', label: 'Eco-Friendly', description: 'Organic pest control' },
    ],
  },
};

// Category questions mapping
export const categoryQuestions: CategoryQuestions = {
  'home-cleaning': cleaningQuestions,
  'deep-cleaning': cleaningQuestions,
  'ac-service': acServiceQuestions,
  'ac-repair': acServiceQuestions,
  'plumbing': plumbingQuestions,
  'electrical': electricalQuestions,
  'appliance-repair': applianceRepairQuestions,
  'carpentry': carpentryQuestions,
  'painting': paintingQuestions,
  'pest-control': pestControlQuestions,
};

// Get questions for a specific category
export const getQuestionsForCategory = (categorySlug: string) => {
  return categoryQuestions[categorySlug] || cleaningQuestions; // Default to cleaning
};

// Get question for a specific step and category
export const getQuestionForStep = (
  categorySlug: string,
  step: 'space' | 'requirements' | 'history' | 'outcome'
) => {
  const questions = getQuestionsForCategory(categorySlug);
  
  switch (step) {
    case 'space':
      return questions.spaceQuestion;
    case 'requirements':
      return questions.requirementsQuestion;
    case 'history':
      return questions.historyQuestion;
    case 'outcome':
      return questions.outcomeQuestion;
    default:
      return questions.spaceQuestion;
  }
};
