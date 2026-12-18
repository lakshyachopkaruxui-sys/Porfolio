export const SYRINGE_RATINGS = [
  ['Grip security against slipping', '2.3', '7.0', '+4.7'],
  ['Thumb strain', '2.0', '6.7', '+4.7'],
  ['Glove usability', '2.0', '6.0', '+4.0'],
  ['Finger strain', '3.0', '6.3', '+3.3'],
  ['Secure hold', '3.7', '6.7', '+3.0'],
  ['One-hand use', '2.7', '5.7', '+3.0'],
  ['Hand stability', '3.3', '6.0', '+2.7'],
  ['Measurement readability', '4.0', '6.0', '+2.0'],
  ['Pain level', '4.0', '5.7', '+1.7'],
  ['Hand fatigue', '3.3', '5.0', '+1.7'],
  ['Wrist posture', '3.7', '5.3', '+1.6'],
  ['Overall comfort', '4.3', '5.7', '+1.4'],
  ['Overall design', '5.7', '6.3', '+0.6'],
  ['User confidence', '5.7', '6.0', '+0.3'],
  ['Physical effort', '4.0', '4.0', '0.0'],
  ['Safety feeling', '5.7', '5.7', '0.0'],
  ['Plunger force', '4.3', '4.0', '−0.3'],
  ['Usage strain', '5.0', '4.7', '−0.3'],
  ['Plunger control', '5.3', '5.0', '−0.3'],
  ['Plunger smoothness', '6.3', '5.3', '−1.0'],
  ['Perceived dose-setting precision', '6.7', '5.0', '−1.7'],
];

export const measures = [
  {
    attribute: 'Grip security against slipping', label: 'Grip security', origin: '43% 41%', zoom: 1.16,
    observation: 'The mean grip security rating rose from 2.3 to 7.0.',
  },
  {
    attribute: 'Physical effort', label: 'Physical effort', origin: '50% 50%', zoom: 1,
    observation: 'Mean perceived effort was 4.0 for both syringes. Individual ratings may have differed.',
  },
  {
    attribute: 'Perceived dose-setting precision', label: 'Dose precision', origin: '64% 44%', zoom: 1.32,
    observation: 'Mean perceived precision fell from 6.7 to 5.0. We did not measure the amount delivered.',
  },
];
