import { LessonModule } from '../common/types';

export const UNIT_COLORS = ['blue', 'purple', 'green'];
export const HEARTS_MAX = 5;
export const OFFSETS = [0, 55, 0, -55, 0, 55, 0, -55];

export const MODULES: LessonModule[] = [
  {
    id: 'html',
    name: 'HTML Basics',
    unit: 1,
    lessons: [
      {
        id: 'html-1',
        title: 'Tags & Elements',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: 'Which tag creates a hyperlink?', options: ['<link>', '<a>', '<href>', '<nav>'], answer: 1 },
          { type: 'fill', prompt: 'Complete the tag that starts a paragraph:', code: '<____>Hello world</p>', answer: 'p', hint: 'p' },
          { type: 'code', prompt: 'Write an <h1> heading that says: Welcome', pattern: '<h1>\\s*Welcome\\s*<\\/h1>', placeholder: '<h1>Welcome</h1>' },
        ],
      },
      {
        id: 'html-2',
        title: 'Attributes',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: "Which attribute sets an image's source?", options: ['href', 'src', 'alt', 'link'], answer: 1 },
          { type: 'fill', prompt: 'Fill in the attribute name to open a link in a new tab:', code: '<a href="#" ____="_blank">Go</a>', answer: 'target', hint: 'target' },
          { type: 'code', prompt: 'Write an <img> tag with src="cat.png" and alt="A cat"', pattern: 'img[^>]*src="cat\\.png"[^>]*alt="A cat"', placeholder: '<img src="cat.png" alt="A cat">' },
        ],
      },
      {
        id: 'html-3',
        title: 'Divs & Spans',
        xp: 25,
        questions: [
          { type: 'mcq', prompt: 'Which element is a block-level generic container?', options: ['<span>', '<div>', '<b>', '<i>'], answer: 1 },
          { type: 'mcq', prompt: "Which element is inline (doesn't start a new line)?", options: ['<div>', '<section>', '<span>', '<p>'], answer: 2 },
          { type: 'fill', prompt: 'Complete the closing tag:', code: '<div>Content</__>', answer: 'div', hint: 'div' },
        ],
      },
    ],
  },
  {
    id: 'css',
    name: 'CSS Styling',
    unit: 2,
    lessons: [
      {
        id: 'css-1',
        title: 'Selectors',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: "Which selector targets an element with class 'card'?", options: ['#card', '.card', '*card', 'card{}'], answer: 1 },
          { type: 'fill', prompt: 'Select all <p> elements inside .article:', code: '.article ____ { color: red; }', answer: 'p', hint: 'p' },
          { type: 'code', prompt: "Write a rule that sets color: blue for id 'title'", pattern: '#title\\s*\\{[^}]*color:\\s*blue', placeholder: '#title { color: blue; }' },
        ],
      },
      {
        id: 'css-2',
        title: 'Box Model',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: "Which property adds space INSIDE an element's border?", options: ['margin', 'padding', 'gap', 'border-spacing'], answer: 1 },
          { type: 'fill', prompt: 'Complete the property for space outside the border:', code: '____: 10px;', answer: 'margin', hint: 'margin' },
          { type: 'mcq', prompt: 'box-sizing: border-box includes which in the width?', options: ['Only content', 'Content + padding + border', 'Only margin', 'Nothing'], answer: 1 },
        ],
      },
      {
        id: 'css-3',
        title: 'Flexbox Basics',
        xp: 25,
        questions: [
          { type: 'mcq', prompt: 'Which property turns a container into a flex container?', options: ['display: flex', 'position: flex', 'flex: on', 'layout: flex'], answer: 0 },
          { type: 'fill', prompt: 'Center items on the main axis:', code: 'justify-content: ____;', answer: 'center', hint: 'center' },
          { type: 'code', prompt: 'Write a rule making .row a flex container with items centered', pattern: '\\.row\\s*\\{[^}]*display:\\s*flex[^}]*justify-content:\\s*center', placeholder: '.row { display: flex; justify-content: center; }' },
        ],
      },
    ],
  },
  {
    id: 'js',
    name: 'JavaScript',
    unit: 3,
    lessons: [
      {
        id: 'js-1',
        title: 'Variables',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: 'Which keyword declares a block-scoped, reassignable variable?', options: ['var', 'let', 'const', 'def'], answer: 1 },
          { type: 'fill', prompt: 'Complete the declaration for a constant:', code: '____ pi = 3.14;', answer: 'const', hint: 'const' },
          { type: 'code', prompt: 'Declare a variable named age with the value 20', pattern: 'let\\s+age\\s*=\\s*20', placeholder: 'let age = 20;' },
        ],
      },
      {
        id: 'js-2',
        title: 'Loops',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: 'Which loop runs its body at least once, even if the condition is false?', options: ['for', 'while', 'do...while', 'forEach'], answer: 2 },
          { type: 'fill', prompt: 'Complete the increment in this loop:', code: 'for(let i = 0; i < 5; ____){ console.log(i); }', answer: 'i++', hint: 'i++' },
          { type: 'code', prompt: 'Write a for loop that logs numbers 0 through 2', pattern: 'for\\s*\\(let i\\s*=\\s*0;\\s*i\\s*<\\s*3', placeholder: 'for(let i = 0; i < 3; i++){ console.log(i); }' },
        ],
      },
      {
        id: 'js-3',
        title: 'Functions',
        xp: 25,
        questions: [
          { type: 'mcq', prompt: 'What keyword defines a reusable block of code?', options: ['function', 'loop', 'class', 'return'], answer: 0 },
          { type: 'fill', prompt: 'Complete the function that returns a sum:', code: 'function add(a, b) { ____ a + b; }', answer: 'return', hint: 'return' },
          { type: 'code', prompt: 'Write a function named greet that returns "Hi"', pattern: 'function\\s+greet\\s*\\([^)]*\\)\\s*\\{[^}]*return\\s*"Hi"', placeholder: 'function greet() {\n  return "Hi";\n}' },
        ],
      },
    ],
  },
  {
    id: 'react',
    name: 'React',
    unit: 4,
    lessons: [
      {
        id: 'react-1',
        title: 'Components & JSX',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: 'What does JSX let you write inside JavaScript?', options: ['SQL queries', 'HTML-like markup', 'CSS animations', 'YAML config'], answer: 1 },
          { type: 'fill', prompt: 'Complete the function component that returns a heading:', code: 'function App() {\n  ____ <h1>Hello</h1>;\n}', answer: 'return', hint: 'return' },
          { type: 'code', prompt: 'Write a function component named Greeting that returns <p>Hi</p>', pattern: 'function\\s+Greeting\\s*\\([^)]*\\)\\s*\\{[^}]*return[^;]*<p>\\s*Hi\\s*<\\/p>', placeholder: 'function Greeting() {\n  return <p>Hi</p>;\n}' },
        ],
      },
      {
        id: 'react-2',
        title: 'Props',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: 'How does a component receive data from its parent?', options: ['Global variables', 'props', 'cookies', 'the URL bar'], answer: 1 },
          { type: 'fill', prompt: "Access the 'name' prop passed into this component:", code: 'function Hello(props) {\n  return <p>Hi {props.____}</p>;\n}', answer: 'name', hint: 'name' },
          { type: 'code', prompt: 'Write JSX that renders a Hello component with a name prop set to "Sam"', pattern: '<Hello[^>]*name="Sam"', placeholder: '<Hello name="Sam" />' },
        ],
      },
      {
        id: 'react-3',
        title: 'State with useState',
        xp: 25,
        questions: [
          { type: 'mcq', prompt: 'Which hook lets a component remember and update a value across renders?', options: ['useEffect', 'useState', 'useRef', 'useMemo'], answer: 1 },
          { type: 'fill', prompt: 'Complete the state declaration for a counter starting at 0:', code: 'const [count, setCount] = ____(0);', answer: 'useState', hint: 'useState' },
          { type: 'code', prompt: 'Write a useState declaration for a boolean named isOpen, starting false', pattern: 'const\\s*\\[\\s*isOpen\\s*,\\s*setIsOpen\\s*\\]\\s*=\\s*useState\\(false\\)', placeholder: 'const [isOpen, setIsOpen] = useState(false);' },
        ],
      },
    ],
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    unit: 5,
    lessons: [
      {
        id: 'nextjs-1',
        title: 'File-Based Routing',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: 'In the App Router, which file defines the UI for a route?', options: ['route.js', 'page.js', 'index.js', 'main.js'], answer: 1 },
          { type: 'mcq', prompt: 'What folder name creates a dynamic route segment like /posts/[id]?', options: ['(id)', '{id}', '[id]', '<id>'], answer: 2 },
          { type: 'fill', prompt: "Complete the folder that would define the '/about' route:", code: 'app/____/page.js', answer: 'about', hint: 'about' },
        ],
      },
      {
        id: 'nextjs-2',
        title: 'Server & Client Components',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: 'By default, components in the App Router render:', options: ['On the client only', 'On the server', 'In a web worker', 'Never'], answer: 1 },
          { type: 'fill', prompt: 'Add the directive that marks a file as a Client Component:', code: '____;\n\nimport { useState } from "react";', answer: '"use client"', hint: '"use client"' },
          { type: 'code', prompt: 'Write the single line needed at the very top of a file to make it a Client Component', pattern: '^\\s*"use client"', placeholder: '"use client";' },
        ],
      },
      {
        id: 'nextjs-3',
        title: 'Fetching Data',
        xp: 25,
        questions: [
          { type: 'mcq', prompt: 'In a Server Component, how do you typically fetch data?', options: ['useEffect + fetch', 'await fetch() directly in the component', 'localStorage', "You can't fetch data in Next.js"], answer: 1 },
          { type: 'fill', prompt: 'Complete the async component that fetches posts:', code: '____ function Page() {\n  const res = await fetch("/api/posts");\n}', answer: 'async', hint: 'async' },
          { type: 'code', prompt: 'Write a line that awaits fetch("/api/posts") and stores it in a variable named res', pattern: 'const\\s+res\\s*=\\s*await\\s+fetch\\(', placeholder: 'const res = await fetch("/api/posts");' },
        ],
      },
    ],
  },
  {
    id: 'php',
    name: 'PHP',
    unit: 6,
    lessons: [
      {
        id: 'php-1',
        title: 'Syntax & Echo',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: 'How does a PHP script start?', options: ['<script php>', '<?php', '<php>', '#php'], answer: 1 },
          { type: 'fill', prompt: 'Complete the statement that outputs text:', code: '____ "Hello, world!";', answer: 'echo', hint: 'echo' },
          { type: 'code', prompt: 'Write a PHP line that echoes "Hi there"', pattern: 'echo\\s*"Hi there"', placeholder: 'echo "Hi there";' },
        ],
      },
      {
        id: 'php-2',
        title: 'Variables',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: 'How do PHP variables start?', options: ['A dollar sign ($)', 'An at sign (@)', 'A hash (#)', 'No prefix'], answer: 0 },
          { type: 'fill', prompt: 'Complete the variable declaration:', code: '____name = "Sam";', answer: '$', hint: '$' },
          { type: 'code', prompt: 'Declare a variable $age with the value 20', pattern: '\\$age\\s*=\\s*20', placeholder: '$age = 20;' },
        ],
      },
      {
        id: 'php-3',
        title: 'Arrays',
        xp: 25,
        questions: [
          { type: 'mcq', prompt: 'Which function adds an element to the end of a PHP array?', options: ['array_push()', 'push()', 'append()', 'add()'], answer: 0 },
          { type: 'fill', prompt: 'Complete the array declaration:', code: '$colors = ____("red", "blue");', answer: 'array', hint: 'array' },
          { type: 'code', prompt: 'Write a line creating $nums as an array with 1, 2, 3', pattern: '\\$nums\\s*=\\s*\\[\\s*1\\s*,\\s*2\\s*,\\s*3\\s*\\]', placeholder: '$nums = [1, 2, 3];' },
        ],
      },
    ],
  },
  {
    id: 'python',
    name: 'Python',
    unit: 7,
    lessons: [
      {
        id: 'python-1',
        title: 'Variables & Print',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: 'Which function displays output in Python?', options: ['print()', 'echo()', 'log()', 'show()'], answer: 0 },
          { type: 'fill', prompt: 'Complete the print statement:', code: '____("Hello, world!")', answer: 'print', hint: 'print' },
          { type: 'code', prompt: 'Write a line assigning age = 20', pattern: 'age\\s*=\\s*20', placeholder: 'age = 20' },
        ],
      },
      {
        id: 'python-2',
        title: 'Loops',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: 'Which loop iterates over a range of numbers most naturally in Python?', options: ['for i in range(5):', 'loop(5):', 'repeat 5:', 'while(5):'], answer: 0 },
          { type: 'fill', prompt: 'Complete the loop that runs 5 times:', code: 'for i in ____(5):\n    print(i)', answer: 'range', hint: 'range' },
          { type: 'code', prompt: 'Write a for loop that prints numbers 0 through 2', pattern: 'for\\s+i\\s+in\\s+range\\(3\\)', placeholder: 'for i in range(3):\n    print(i)' },
        ],
      },
      {
        id: 'python-3',
        title: 'Functions',
        xp: 25,
        questions: [
          { type: 'mcq', prompt: 'Which keyword defines a function in Python?', options: ['func', 'def', 'function', 'lambda only'], answer: 1 },
          { type: 'fill', prompt: 'Complete the function that returns a sum:', code: 'def add(a, b):\n    ____ a + b', answer: 'return', hint: 'return' },
          { type: 'code', prompt: 'Write a function named greet that returns "Hi"', pattern: 'def\\s+greet\\s*\\([^)]*\\)\\s*:[\\s\\S]*return\\s*"Hi"', placeholder: 'def greet():\n    return "Hi"' },
        ],
      },
    ],
  },
  {
    id: 'sql',
    name: 'SQL',
    unit: 8,
    lessons: [
      {
        id: 'sql-1',
        title: 'SELECT Basics',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: 'Which keyword retrieves rows from a table?', options: ['GET', 'SELECT', 'FETCH', 'SHOW'], answer: 1 },
          { type: 'fill', prompt: 'Complete the query that selects every column:', code: 'SELECT ____ FROM users;', answer: '*', hint: '*' },
          { type: 'code', prompt: 'Write a query selecting the name column from the users table', pattern: 'SELECT\\s+name\\s+FROM\\s+users', placeholder: 'SELECT name FROM users;' },
        ],
      },
      {
        id: 'sql-2',
        title: 'Filtering with WHERE',
        xp: 20,
        questions: [
          { type: 'mcq', prompt: 'Which clause filters rows based on a condition?', options: ['FILTER', 'WHERE', 'IF', 'HAVING only'], answer: 1 },
          { type: 'fill', prompt: 'Complete the query filtering by age:', code: 'SELECT * FROM users ____ age > 18;', answer: 'WHERE', hint: 'WHERE' },
          { type: 'code', prompt: "Write a query selecting users where the name equals 'Sam'", pattern: "WHERE\\s+name\\s*=\\s*'Sam'", placeholder: "SELECT * FROM users WHERE name = 'Sam';" },
        ],
      },
      {
        id: 'sql-3',
        title: 'Joining Tables',
        xp: 25,
        questions: [
          { type: 'mcq', prompt: 'Which clause combines rows from two related tables?', options: ['JOIN', 'MERGE', 'LINK', 'COMBINE'], answer: 0 },
          { type: 'fill', prompt: 'Complete the join condition:', code: 'SELECT * FROM orders\nJOIN users ____ orders.user_id = users.id;', answer: 'ON', hint: 'ON' },
          { type: 'code', prompt: 'Write a JOIN of orders and users matching orders.user_id to users.id', pattern: 'JOIN\\s+users\\s+ON\\s+orders\\.user_id\\s*=\\s*users\\.id', placeholder: 'SELECT * FROM orders\nJOIN users ON orders.user_id = users.id;' },
        ],
      },
    ],
  },
];
