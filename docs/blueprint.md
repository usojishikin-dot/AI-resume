# **App Name**: ResumeFlow AI

## Core Features:

- Resume Upload & Parsing: Allow users to upload their resume (pdf or docx) and parse its content for analysis. File upload is done via Firebase Storage. Libraries used: pdfplumber, python-docx.
- Job Description Input: Enable users to paste a job description or provide a job link, which is then scraped using a Cloud Function to extract the job details.
- AI-Powered Resume Tailoring: Utilize the OpenAI GPT-5 API (via Firebase Functions) to rewrite and optimize the resume based on the job description, tailoring the tone and content for better alignment. It uses the LLM as a tool.
- ATS Compatibility Check: Use AI to analyze the resume for ATS compatibility, identifying potential structure issues, missing keywords, and red flags. A resume match score (0-100) is assigned.
- 3D Interactive Dashboard: Visualize the resume analysis results on a 3D dashboard using React Three Fiber, featuring an AI Score Orb and floating panels for ATS analysis, missing keywords, red flags, and suggestions. It enables customization and offers a light/dark mode toggle.
- Analysis History: Store each resume optimization analysis in Firestore, allowing users to track their progress over time through visualizations and download the optimized resume.

## Style Guidelines:

- Primary color: A vibrant purple (#9D4EDD) to represent intelligence, focus, and future-forward thinking.
- Background color: A light lavender (#E9D5FF), nearly white, suggesting cleanliness and precision without being sterile.
- Accent color: A strong pink (#EE4266), adding vibrance to buttons and dashboard elements. This hue is analogous to the primary color.
- Body text: 'Inter', a grotesque-style sans-serif with a modern, machined, objective, neutral look; suitable for body text.
- Headlines: 'Space Grotesk' sans-serif, a computerized, techy, scientific feel; suitable for headlines and short amounts of body text; use this for headlines and 'Inter' for body
- Code font: 'Source Code Pro' for any code snippets.
- Use a set of modern, minimalist icons (line icons) to represent different features and aspects of the resume analysis. These icons should be consistent and easily understandable.
- The layout should be clean and intuitive, with a clear hierarchy of information. The 3D dashboard should be the central focus, with supporting panels arranged logically around it.
- Subtle animations and transitions should be used to enhance the user experience, such as the floating panels in the 3D dashboard and smooth transitions between different views. Framer Motion would be ideal.