// Approved wording: Heal Plan Invest January plan, "Free tool: The Money Clarity Check".

const CALL_URL = 'https://calendly.com/healplaninvest/discovery-call';

const AREAS = [
  { id: 'income', name: 'Income' },
  { id: 'debt', name: 'Debt' },
  { id: 'savings', name: 'Savings' },
  { id: 'insurance', name: 'Insurance' },
  { id: 'retirement', name: 'Retirement' },
  { id: 'legacy', name: 'Legacy' }
];

// Two questions per area, in area order. Answers score 8, 4, 0.
const QUESTIONS = [
  { q: 'Could you say your monthly <span class="nb">take-home</span> pay right now without checking?',
    a: ['Yes, to the dollar', 'Roughly', 'Not really'] },
  { q: 'When a raise or bonus comes in, what usually happens to it?',
    a: ['Most of it has a job before it lands', 'Some gets saved', 'It disappears into everyday life'] },
  { q: 'Do you know the total of everything you owe, cards, loans and car included?',
    a: ['Yes', 'Roughly', 'I’d rather not look'] },
  { q: 'How does your debt feel right now?',
    a: ['No debt, or it’s on a plan with an end date', 'Manageable, but there’s no real plan', 'Heavy'] },
  { q: 'If a big surprise bill landed next month, how would you cover it?',
    a: ['Savings set aside for exactly that', 'Some savings and some card', 'Mostly a card or borrowing'] },
  { q: 'Does your saving happen on its own?',
    a: ['Yes, it’s automatic', 'Sometimes', 'Only when there’s money left over'] },
  { q: 'Do you know what your life and disability insurance would pay if something happened to you?',
    a: ['Yes', 'Roughly', 'No idea'] },
  { q: 'When did you last review your insurance?',
    a: ['In the last year', 'One to three years ago', 'I can’t remember'] },
  { q: 'Do you know roughly what you’ll need to live on once work is optional?',
    a: ['Yes, I’ve worked it out', 'I have a rough idea', 'Not yet'] },
  { q: 'Has your retirement contribution gone up since your last raise?',
    a: ['Yes', 'I’m not sure', 'No'] },
  { q: 'Do you have a will, with your beneficiaries up to date?',
    a: ['Yes, both', 'One of them', 'Neither'] },
  { q: 'If something happened to you tomorrow, would your family know where everything is?',
    a: ['Yes, it’s all written down', 'Some of it', 'Not really'] }
];

const BANDS = [
  { id: 'low', from: 0, title: 'Time for a fresh start.',
    text: 'You’re doing a lot right, and a few big pieces are still a bit foggy. That’s very common, and it’s very fixable. <b>Money Reset™</b> is built for exactly this: 21 days to see clearly, decide what matters and leave with a written plan.' },
  { id: 'mid', from: 50, title: 'Solid ground, ready to grow.',
    text: 'Your basics are in place. What’s missing is a plan that ties it all together and keeps up with your life. That’s what <b>Millionaire Shift™</b> is for.' },
  { id: 'high', from: 80, title: 'Organized and looking ahead.',
    text: 'You’ve done the work, and it shows. If retirement is within about ten years, <b>Six Figure RetiHERment®</b> will turn what you’ve built into a plan for living on it. If it’s further off, <b>Millionaire Shift™</b> will help you build on what you have and map out what comes next.' }
];

const LOGO_SRC = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22704%22 height=%22614.9%22 viewBox=%220 0 704 614.9%22%3E%3Cg fill=%22%231a1a1a%22%3E%3Cpath d=%22M223.6 301.9v.3c-1.4 8.3-8.6 12.7-19 11l-13.9-2.4 4.6-27.9 13.8 2.3c10.5 1.8 16 7.7 14.5 16.7M379.5 354l23.7 4-6.8-32z%22/%3E%3Cpath d=%22m484.4 354.7-8.2 49.2 34.2-1.3zm64.8 47.2-3.7 22.5-25.6-4.3-9.1-16.8-.4-.7-26-47.9-8.2 49.2-.1.7-1.3 8-29-4.8.4-2 .1-.8 17-102.7 27.4 4.5 34.1 63 9.3-55.8 29 4.9-13.8 82.2zM435.8 406l-3.6-.6-19.8-3.3-4.6-20-40.7-6.8-10.6 17.5-30.8-5 62.6-98.9 28.2 4.7L443.2 405l.2.7.4 1.6zm-234.4-70-14.5-2.4-5 30.2-29.3-4.9 14.3-85.8v-.5l3.3-19.2 45.2 7.5q4 .7 7.8 1.8l1 .2c21 6.3 32.3 21.7 28.9 42.4v.3c-4.2 24.9-25.5 34.8-51.7 30.4m127.2 26-4.2 25.6-80.4-13.4 17.6-105.5 29.2 4.9-13.3 79.9zm345.9-72-311-51.6-1.3-.3-108.6-18L232 224l-1.4-7.6-42.1-7 3.9 21.6-31 5.5-5.7-32.6L72.8 190l-2.6-.2a16 16 0 0 0-15.9 13.5L39 295.8 28 362c-1.4 8.7 4.5 17 13.3 18.5l195 32.4 3.6.6 217.9 36.3a54 54 0 0 1 16.2-3 67 67 0 0 1 43.8 12.4l-.4.5 3.3.5-.5-13.3 92.2-3.4 1 25.5-31.6 1.2v.2l77 12.8 14.3-86v-.7l14.7-87.9a16 16 0 0 0-13.2-18.5m-190 64.7-8.3 49.2 34.2-1.3z%22/%3E%3Cpath d=%22m117.1 462.1 4 105.1-29.3 1.2-4-105.2zm36.7-1.4 45.3 54-2-55.6 28.7-1 4 105-25.5 1-47.1-56 2.2 57.7-28.9 1-4-105zm107.3-4 26.4 65.6L309 455l32-1.2-38.7 107.5-27 1L228.6 458zm196.6-7a54 54 0 0 1 16.2-2.8c17.9-.7 32 3.6 43.8 12.3l-.4.5-.8 1.3-12.6 19.3a53 53 0 0 0-29.9-9.2c-7 .3-10.4 3.4-10.2 7.1v.3c.2 4.8 3.9 6.8 18.5 9.6 24.4 4.3 39.7 11.6 40.5 31.2v.3c.8 21.5-15.7 35-41.2 35.9-18.4.7-36-4.4-49.3-15l.6 15-85.3 3.2-4-105.1 84.5-3.2 1 24.8-55.8 2 .6 16 50.5-1.9.9 23-50.5 1.9.6 16.7 56.5-2.2.3 8.5 15-19.3a54 54 0 0 0 34.5 11.4q11.9-.8 11.8-7.7v-.3c-.2-4.3-3.8-6.6-18.2-9.4-22.5-4.2-40-10-40.8-31.5v-.4c-.6-14 7-25.5 20.7-31.2zm154.6-6.2 1 25.5-31.6 1.2v1.6l3 78-29.2 1.1-3-79.6-31.5 1.2-.4-10.9v-1.4L520 447zm88.7 48.1-3-79.2a16 16 0 0 0-16.7-15.5l-8.3.3-123.8 4.7-3.7 22.5-25.6-4.3-9.1-16.8-34.7 1.3-1.3 8-29-4.8.4-2h-2.8l.4 1.6-8-1.2-196 7.3-6.9.3L15.5 422A16 16 0 0 0 0 438v.7l6 160.8c.4 8.6 7.5 15.4 16.2 15.4h.6l665.8-25h.4c8.5-.6 15-7.7 15-16.2v-.6z%22/%3E%3Cpath d=%22M431.7 540q.3 0 .6.4v-1.2zm-27.3-391.9 25-4.4-18-29.5z%22/%3E%3Cpath d=%22m230.2 213.9-5.7-32.3-39.6 7L188 207l.4 2.4 42.1 7zm261.6-36L472 66.6l31-5.5 14.9 84.3 53.9-9.5 4.8 27zm-37.6 6.7L442.5 166l-43 7.6-4.4 21.3-32.4 5.8 27.5-120.5L420 75l67.3 103.7zm-193.9 34.3-6.7 1.2L232 224l-1.4-7.6-.4-2.4-5.7-32.3-39.6 7L188 207l.4 2.4 3.9 21.6-31 5.5-5.7-32.6-.4-2.4-13.5-76.4 30.8-5.4 7.4 41.7 39.6-7-7.3-41.7L243 107l19.7 111.4zm77.4-128.5 4.6 26.2-59 10.4 3 17 53.4-9.5 4.4 24.3-53.5 9.5 3.1 17.6 59.8-10.6 4.7 26.3-90.4 16-19.7-111.4zM645 171.6 617 13.3a16 16 0 0 0-18.7-13L72 93.4a16 16 0 0 0-13 18.7l13.3 75.6.4 2.3L90 286.3l77-13.6 3.3-19.2 45.2 7.5q4 .7 7.8 1.8l139-24.7 6.6-1.1L632 190.4c8.7-1.6 14.5-10 13-18.7M230.2 214l-5.7-32.3-39.6 7L188 207l.4 2.4 42.1 7z%22/%3E%3C/g%3E%3C/svg%3E';
