export interface DepartmentInfo {
  code: string;
  name: string;
  shortName: string;
  iconName: string;
  color: string;
  description: string;
}

export const INITIAL_DEPARTMENTS: DepartmentInfo[] = [
  {
    code: 'CSE',
    name: 'Computer Science and Engineering',
    shortName: 'CSE',
    iconName: 'Code',
    color: '#BF4A0F',
    description: 'Structured programming, data structures, algorithms, OS, AI, web dev, and core computing.'
  },
  {
    code: 'DS',
    name: 'Data Science',
    shortName: 'Data Science',
    iconName: 'Database',
    color: '#1D4ED8',
    description: 'Statistics, machine learning, deep learning, big data analytics, and data visualization.'
  },
  {
    code: 'EEE',
    name: 'Electrical and Electronic Engineering',
    shortName: 'EEE',
    iconName: 'Zap',
    color: '#13703A',
    description: 'Circuits, electronics, microprocessors, signals, power systems, and telecom.'
  },
  {
    code: 'BBA',
    name: 'Business Administration',
    shortName: 'BBA',
    iconName: 'TrendingUp',
    color: '#16294A',
    description: 'Finance, marketing, accounting, management, supply chain, and business analytics.'
  },
  {
    code: 'Civil',
    name: 'Civil Engineering',
    shortName: 'Civil',
    iconName: 'Building',
    color: '#B42318',
    description: 'Structural mechanics, geotechnical, transportation, environmental, and fluid mechanics.'
  },
  {
    code: 'Pharmacy',
    name: 'Department of Pharmacy',
    shortName: 'Pharmacy',
    iconName: 'Pill',
    color: '#0B6B5E',
    description: 'Pharmacology, clinical pharmacy, medicinal chemistry, and pharmaceutical analysis.'
  },
  {
    code: 'BGE',
    name: 'Biotechnology and Genetic Engineering',
    shortName: 'BGE',
    iconName: 'Dna',
    color: '#9A5B00',
    description: 'Molecular biology, genetic engineering, biochemistry, bioinformatics, and immunology.'
  }
];
