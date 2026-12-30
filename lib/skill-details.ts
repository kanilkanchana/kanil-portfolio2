// Neutral skill descriptions: typical applications, not claims of proficiency.
export type SkillDetail = {
  title: string;
  category: string;
  description: string;
  uses: readonly string[];
  mark: string;
  accent: string;
};
type Entry = readonly [string, readonly string[]];
const DETAILS: Record<string, Entry> = {
  "machine learning": ["Build predictive models that learn patterns from data.", ["Model training", "Classification", "Evaluation"]],
  "computer vision": ["Extract useful information from images and video using visual algorithms and trained models.", ["Object detection", "Image analysis", "Video processing"]],
  "yolo": ["A family of real-time object detection models that locate and classify objects in images and video.", ["Object detection", "Vehicle counting", "Real-time inference"]],
  "onnx": ["An open model format for moving trained machine learning models between compatible tools and runtimes.", ["Model export", "Portable inference", "Deployment"]],
  "object tracking": ["Follow detected objects across video frames and maintain their identities over time.", ["Tracking IDs", "Motion analysis", "Counting"]],
  "node.js": ["A JavaScript runtime for server-side applications, APIs and event-driven services.", ["REST services", "Backend logic", "Asynchronous I/O"]],
  "mongodb": ["A document database that stores flexible, JSON-like records.", ["Data modeling", "Queries", "Aggregation"]],
  "laravel": ["A PHP web framework with routing, database integration and authentication tools.", ["MVC applications", "REST APIs", "Eloquent ORM"]],
  "php": ["A server-side programming language used to develop dynamic websites and web applications.", ["Backend logic", "Forms", "Database integration"]],
  "python": ["A general-purpose programming language widely used in automation, machine learning and backend development.", ["Data processing", "AI workflows", "Scripting"]],
  "sqlite": ["A lightweight relational database that stores data in a local file.", ["SQL queries", "Local storage", "Prototyping"]],
  "rest apis": ["Design HTTP-based interfaces for exchanging structured data between applications.", ["HTTP methods", "JSON responses", "Resource design"]],
  "backend development": ["Develop server-side application logic, data services and integrations.", ["API development", "Authentication", "Database access"]],
  "html": ["Structure accessible web pages with semantic markup.", ["Page structure", "Forms", "Semantic elements"]],
  "css": ["Style web interfaces with responsive layouts, visual effects and animations.", ["Flexbox & Grid", "Responsive layouts", "Transitions"]],
  "javascript": ["Add interactive behavior and application logic to websites and web applications.", ["DOM interaction", "Asynchronous code", "Web applications"]],
  "git": ["Track code changes, manage branches and collaborate through version control.", ["Commits", "Branches", "Merge workflows"]],
  "jupyterlab": ["An interactive notebook environment for experimentation, coding and data analysis.", ["Notebooks", "Python experiments", "Visualization"]],
  "image processing": ["Transform and analyze digital images using filtering, color operations and feature extraction.", ["Filtering", "Thresholding", "Edge detection"]],
  "anaconda": ["Manage Python environments, packages and scientific computing workflows.", ["Conda environments", "Package management", "Data science"]],
  "responsive web": ["Create web interfaces that adapt to different screen sizes and devices.", ["Fluid layouts", "Breakpoints", "Mobile-first design"]],
  "database design": ["Organize data into structures that support reliable storage, relationships and efficient queries.", ["Schema design", "Relationships", "Normalization"]],
  "ai fundamentals": ["Understand core artificial intelligence concepts and how intelligent systems solve problems.", ["Learning methods", "Search & reasoning", "Model evaluation"]],
  "artificial intelligence": ["Develop systems that use reasoning, learning or perception to solve tasks.", ["Machine learning", "Perception", "Problem solving"]],
  "deep learning": ["Use multilayer neural networks to learn representations from complex data.", ["Neural networks", "Training", "Inference"]],
  "opencv": ["A computer vision library for processing images and video.", ["Image filtering", "Contours", "Video analysis"]],
  "tensorflow": ["A machine learning framework for building, training and deploying models.", ["Neural networks", "Training", "Deployment"]],
  "pytorch": ["A machine learning framework for tensor computation and neural network development.", ["Tensors", "Model training", "Research"]],
  "scikit-learn": ["A Python library for conventional machine learning and model evaluation.", ["Classification", "Regression", "Validation"]],
  "numpy": ["A Python library for numerical arrays and mathematical computing.", ["Arrays", "Vectorized operations", "Numerical analysis"]],
  "pandas": ["A Python library for working with structured and tabular data.", ["Data cleaning", "DataFrames", "Analysis"]],
  "keras": ["A high-level interface for building and training neural networks.", ["Model design", "Training", "Evaluation"]],
  "typescript": ["JavaScript with static types to help build maintainable applications.", ["Type safety", "Interfaces", "Application logic"]],
  "react": ["A JavaScript library for building component-based user interfaces.", ["Components", "State management", "Interactive UI"]],
  "next.js": ["A React framework for routing, rendering and full-stack web applications.", ["Server rendering", "Routing", "Web applications"]],
  "express": ["A Node.js web framework for HTTP servers and APIs.", ["Routing", "Middleware", "REST services"]],
  "tailwind css": ["A utility-first CSS framework for building consistent, responsive interfaces.", ["Utility classes", "Responsive design", "Component styling"]],
  "bootstrap": ["A frontend toolkit for responsive websites and interface components.", ["Grid layouts", "Components", "Responsive styling"]],
  "fastapi": ["A Python framework for building typed HTTP APIs.", ["API endpoints", "Validation", "OpenAPI"]],
  "django": ["A Python web framework for database-backed applications.", ["Models", "Routing", "Authentication"]],
  "flask": ["A lightweight Python framework for web services and applications.", ["Routing", "REST services", "Prototyping"]],
  "vue": ["A JavaScript framework for reactive user interfaces.", ["Components", "Reactive state", "Frontend development"]],
  "angular": ["A TypeScript-based framework for structured web applications.", ["Components", "Routing", "Services"]],
  "web development": ["Build and maintain web interfaces, application logic and supporting services.", ["Web applications", "Responsive UI", "Integration"]],
  "frontend development": ["Build the visual and interactive parts of web applications.", ["Interface design", "Browser behavior", "Accessibility"]],
  "full stack development": ["Connect frontend interfaces, backend services and application data.", ["Frontend", "Backend", "Integration"]],
  "api development": ["Build interfaces that allow applications and services to exchange data.", ["Endpoints", "Validation", "Integration"]],
  "sql": ["Query and manage data in relational databases.", ["Queries", "Joins", "Transactions"]],
  "mysql": ["A relational database management system for structured application data.", ["SQL queries", "Schema design", "Transactions"]],
  "postgresql": ["An open-source relational database with advanced query and data modeling features.", ["SQL", "Indexes", "Transactions"]],
  "supabase": ["A backend platform built around PostgreSQL, with authentication and storage services.", ["Database", "Authentication", "Storage"]],
  "firebase": ["An application platform providing backend services for web and mobile apps.", ["Authentication", "Data storage", "Hosting"]],
  "redis": ["An in-memory data store used for fast access and caching.", ["Caching", "Queues", "Key-value data"]],
  "mariadb": ["A relational database system for SQL-based applications.", ["SQL queries", "Schemas", "Transactions"]],
  "sql server": ["Microsoft's relational database system for managing structured data.", ["T-SQL", "Data modeling", "Queries"]],
  "nosql": ["Database approaches designed around non-relational data models.", ["Documents", "Key-value storage", "Flexible schemas"]],
  "databases": ["Store, organize and retrieve application data.", ["Data modeling", "Queries", "Integrity"]],
  "github": ["A platform for hosting Git repositories and collaborating on software.", ["Repositories", "Pull requests", "Code review"]],
  "gitlab": ["A platform for Git collaboration and software delivery workflows.", ["Repositories", "Code review", "CI/CD"]],
  "docker": ["Package applications and dependencies in portable containers.", ["Containers", "Images", "Development environments"]],
  "kubernetes": ["Orchestrate containerized workloads across computing resources.", ["Deployments", "Services", "Scaling"]],
  "visual studio code": ["A code editor for software development and debugging.", ["Code editing", "Debugging", "Extensions"]],
  "postman": ["A toolkit for exploring, testing and documenting APIs.", ["HTTP requests", "API testing", "Collections"]],
  "linux": ["An operating system ecosystem widely used for development and servers.", ["Shell commands", "Files", "Server environments"]],
  "ci/cd": ["Automate code integration, testing and application delivery.", ["Builds", "Automated tests", "Deployment"]],
  "github actions": ["Automate repository workflows through event-driven jobs.", ["CI builds", "Testing", "Deployment"]],
  "cloud computing": ["Use remotely hosted computing, storage and application services.", ["Compute", "Storage", "Scalability"]],
  "aws": ["A cloud platform providing computing, storage and application services.", ["Cloud infrastructure", "Storage", "Deployment"]],
  "azure": ["Microsoft's cloud platform for infrastructure and application services.", ["Compute", "Storage", "Cloud applications"]],
  "gcp": ["Google's cloud platform for computing, data and managed services.", ["Cloud services", "Data", "Deployment"]],
  "vercel": ["A deployment platform for modern web applications.", ["Web hosting", "Build pipelines", "Preview deployments"]],
  "npm": ["A package manager and registry for JavaScript projects.", ["Dependencies", "Scripts", "Package management"]],
  "autodesk 3ds max": ["A professional 3D modeling and visualization application.", ["3D modeling", "Materials", "Rendering"]],
  "autodesk maya": ["A 3D production application for animation, modeling and rigging.", ["Character animation", "Rigging", "3D modeling"]],
  "adobe premiere pro": ["A video editing application for assembling footage and producing finished videos.", ["Timeline editing", "Color correction", "Audio & export"]],
  "adobe after effects": ["A motion graphics and visual effects application for compositing and animation.", ["Motion graphics", "Compositing", "Keyframe animation"]],
  "adobe photoshop": ["A raster image editing application for digital artwork, photo editing and visual design.", ["Image retouching", "Layers & masks", "Digital design"]],
  "adobe illustrator": ["A vector graphics application for scalable artwork and visual design.", ["Vector illustration", "Logo design", "Typography"]],
  "blender": ["An open-source 3D creation suite for modeling, animation and rendering.", ["3D modeling", "Materials & lighting", "Animation & rendering"]],
  "unreal engine": ["A real-time 3D engine for interactive applications, games and visualization.", ["Real-time scenes", "Blueprints", "3D environments"]],
  "android studio": ["An integrated development environment for Android applications.", ["Android interfaces", "App development", "Emulator & debugging"]],
  "ai & machine learning": ["Explore intelligent systems, visual understanding and data-driven models.", ["Model development", "Computer vision", "Python workflows"]],
  "development tools": ["Tools that support coding, experimentation, collaboration and software delivery.", ["Version control", "Development environments", "Testing"]],
  "other technical skills": ["Additional technologies included in the technical toolkit.", ["Complementary tools", "Technical concepts"]]
};
const ALIASES: Record<string,string> = {
  "ai":"artificial intelligence", "ai/ml":"machine learning", "html5":"html", "css3":"css",
  "node":"node.js", "nodejs":"node.js", "react.js":"react", "reactjs":"react", "nextjs":"next.js",
  "express.js":"express", "expressjs":"express", "rest api":"rest apis", "restful api":"rest apis",
  "restful apis":"rest apis", "responsive web design":"responsive web", "tailwind":"tailwind css",
  "jupyter lab":"jupyterlab", "jupyter":"jupyterlab", "jupyter notebook":"jupyterlab", "jupyter notebooks":"jupyterlab",
  "conda":"anaconda", "mongo db":"mongodb", "my sql":"mysql", "postgres":"postgresql",
  "vs code":"visual studio code", "microsoft sql server":"sql server", "database":"databases",
  "database management":"databases", "front-end development":"frontend development",
  "back-end development":"backend development", "full-stack development":"full stack development",
  "fullstack development":"full stack development", "vue.js":"vue", "vuejs":"vue",
  "google cloud":"gcp", "aws cloud":"aws"
};
export function skillDetail(title: string, category: string, mark: string, accent: string): SkillDetail {
  const key = title.trim().toLowerCase().replace(/\s+/g, " ");
  const canonical = ALIASES[key] ?? (key.startsWith("yolo") ? "yolo" : key.startsWith("onnx") ? "onnx" : key);
  const info = DETAILS[canonical];
  return {
    title, category, mark, accent,
    description: info?.[0] ?? `${title} is listed in the ${category.toLowerCase()} toolkit.`,
    uses: info?.[1] ?? [],
  };
}
