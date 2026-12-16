// The Story Book: short true stories from the history of programming, opened with stars.
import type { Profile } from '../save/schema';
import { ALL_LEVELS } from './worlds';

export interface StoryDef {
  id: string;
  /** stars needed to open it */
  stars: number;
  year: string;
  title: string;
  text: string;
}

export const STORIES: StoryDef[] = [
  {
    id: 'ada', stars: 1, year: '1843', title: 'The First Programmer',
    text: 'Long ago, a woman named Ada Lovelace wrote steps for a machine made of gears. The machine was never finished, but her steps were the first computer program ever. That makes Ada the very first programmer!',
  },
  {
    id: 'loom', stars: 4, year: '1804', title: 'The Weaving Machine',
    text: 'A man named Joseph Jacquard built a weaving machine that read cards with little holes. The holes told the machine which threads to lift, so it could weave flowers and birds all by itself. Cards with holes later helped the first computers too.',
  },
  {
    id: 'bits', stars: 8, year: '1937', title: 'Zero and One',
    text: 'Claude Shannon showed that switches that are only on or off can do math. Computers still work this way: we write on as one and off as zero, like a light. With lots and lots of ones and zeros, a computer can make pictures, music and games!',
  },
  {
    id: 'census', stars: 13, year: '1890', title: 'Counting Machine',
    text: 'Counting all the people in America took years with pencil and paper. Herman Hollerith made a machine that counted holes punched in cards. It did the job much faster, and his company later grew into a giant computer company.',
  },
  {
    id: 'turing', stars: 18, year: '1936', title: 'A Machine That Follows Rules',
    text: 'Alan Turing imagined a simple machine that reads a long paper tape and follows rules, one step at a time. He showed that a machine like that could solve all kinds of problems. Every computer today works on his idea!',
  },
  {
    id: 'eniac', stars: 24, year: '1945', title: 'The Giant Computer',
    text: 'One of the first computers, ENIAC, was as big as a whole room and as heavy as five elephants. Six clever women programmed it by plugging in cables and turning switches. Now a phone in your pocket is much, much faster.',
  },
  {
    id: 'moth', stars: 30, year: '1947', title: 'The First Real Bug',
    text: 'One day a big computer stopped working. The team looked inside and found a real moth stuck in it! They taped the moth into their notebook. Today we still call mistakes in programs bugs, and fixing them is called debugging.',
  },
  {
    id: 'hopper', stars: 37, year: '1952', title: 'Talking to Computers with Words',
    text: 'Grace Hopper wanted people to tell computers what to do with words, not just numbers. She made a helper program that turns words into computer code. Because of her, programming became much easier for everyone.',
  },
  {
    id: 'tennis', stars: 44, year: '1958', title: 'The First Video Game',
    text: 'A scientist named William Higinbotham wanted visitors at his lab to have fun. He made a tennis game on a tiny round screen, with a bouncing dot for a ball. People stood in long lines to play it!',
  },
  {
    id: 'turtle', stars: 52, year: '1970', title: 'The Robot Turtle',
    text: 'Seymour Papert and his friends made a language for children called Logo. Kids typed forward and turn, and a little robot turtle drove across the floor drawing lines. Just like you move your hero with blocks!',
  },
  {
    id: 'mouse', stars: 60, year: '1968', title: 'The Wooden Mouse',
    text: 'Douglas Engelbart made the first computer mouse out of a wooden box with two wheels. It had a long cord like a tail, so people called it a mouse. He showed it to the world in a big demo in 1968.',
  },
  {
    id: 'moon', stars: 69, year: '1969', title: 'Code That Went to the Moon',
    text: 'When astronauts flew to the Moon, a computer helped them land. Margaret Hamilton led the team that wrote its program. The printed code made a stack of paper as tall as she was!',
  },
  {
    id: 'email', stars: 78, year: '1971', title: 'The First Email',
    text: 'Ray Tomlinson sent the first email between two computers standing side by side. He picked the at sign to join a person’s name and their computer’s name. We still use that sign in every email address today.',
  },
  {
    id: 'pixel', stars: 88, year: '1957', title: 'The First Pixel Picture',
    text: 'Russell Kirsch put the first photo into a computer. It was a picture of his baby son, made of tiny squares called pixels. The pictures in this game are made of pixels too!',
  },
  {
    id: 'smiley', stars: 99, year: '1982', title: 'The First Smiley',
    text: 'Scott Fahlman wanted to show when he was joking in a computer message. He typed a colon, a dash and a bracket. Turn your head to the side and it looks like a smiling face!',
  },
  {
    id: 'music', stars: 111, year: '1951', title: 'A Computer Sings',
    text: 'In 1951, a big computer in England was taught to play songs by clicking its speaker very fast. The radio recorded it, and you can still listen to it today. It was one of the first times a computer made music.',
  },
  {
    id: 'web', stars: 125, year: '1989', title: 'The World Wide Web',
    text: 'Tim Berners-Lee wanted scientists to share their work easily. He invented web pages with links you can click to jump from page to page. He shared his idea with the whole world for free!',
  },
  {
    id: 'mars', stars: 140, year: '1997', title: 'A Robot on Mars',
    text: 'A little robot called Sojourner drove on the planet Mars. Messages from Earth take minutes to get there, so nobody could steer it like a toy car. The robot followed its program and used its own sensors to drive around rocks, a bit like if blocks in this game!',
  },
  {
    id: 'blocks', stars: 160, year: '2007', title: 'Coding with Blocks',
    text: 'A team of helpers made Scratch, a way for kids to code by snapping picture blocks together, like toy bricks. Millions of children around the world have made games and stories with it. Coding with blocks is real coding!',
  },
  {
    id: 'you', stars: 200, year: '★', title: 'The Next Programmer',
    text: 'Every programmer in this book started as a beginner who was curious and did not give up. You have solved so many puzzles and rescued so many dragons. Maybe one day your story will be in a book like this!',
  },
];

export const STORY_BY_ID: Record<string, StoryDef> = Object.fromEntries(STORIES.map((s) => [s.id, s]));

const STAR_LEVELS = new Set(ALL_LEVELS.map((l) => l.id));
/** Stars that count for the Story Book: campaign and mastery levels (not home-made levels). */
export const storyStars = (p: Profile) =>
  Object.entries(p.levels).reduce((a, [id, l]) => a + (STAR_LEVELS.has(id) ? l.stars : 0), 0);

export const storiesOpen = (stars: number) => STORIES.filter((s) => s.stars <= stars);
export const nextStory = (stars: number) => STORIES.find((s) => s.stars > stars);
