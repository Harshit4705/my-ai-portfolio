export type Experience = {
    role: string;
    company: string;
    start: string;
    end: string;
    location: string;
    summary: string;
    points: string[];
    stack: string[];
};

export type Project = {
    title: string;
    blurb: string;
    points: string[];
    tech: string[];
    /** shown in the row; internal work without a public date shows its company instead */
    date?: string;
    /** public code or demo; internal client work has none */
    link?: string;
    linkLabel?: string;
    image?: string;
};

export const resumeData = {
    name: "Harshit Chawla",
    firstName: "Harshit",
    lastName: "Chawla",
    title: "AI Engineer",
    email: "harshitchawlawork@gmail.com",
    phone: "+91-9560700282",
    location: "Delhi, India",
    timezone: "Asia/Kolkata",
    portfolio: "https://harshitchawla.vercel.app",
    links: {
        linkedin: "https://linkedin.com/in/harshitchawla4705",
        github: "https://github.com/Harshit4705",
        huggingface: "https://huggingface.co/Harshit4705",
    },
    // The hero headline. Each word becomes a token in the attention map.
    headline: "I build retrieval systems, voice agents and models that hold up in production.",
    summary:
        "AI Engineer at Mastek, building enterprise GenAI on Azure AI Foundry. I compare LLMs on quality, latency and cost, swap expensive LLM calls for classic ML where it does the job just as well, and ship the FastAPI services and dashboards that put models in front of planners. Before that I trained a transformer from scratch, shipped a real-time hair segmentation app for a client, and won the GenAI Hackathon at IIT Delhi.",
    interests: ["Generative AI", "Agentic systems", "Enterprise RAG", "AI product engineering", "Research automation"],
    stats: [
        { value: 3, suffix: "", label: "AI roles since 2025" },
        { value: 8.38, suffix: "", label: "BCA CGPA, GGSIPU", decimals: 2 },
        { value: 85, suffix: "%+", label: "forecast accuracy, rental demand model" },
        { value: 2, suffix: "", label: "hackathon wins in 2025" },
    ],
    experience: [
        {
            role: "AI Engineer Intern",
            company: "Mastek",
            start: "Jul 2026",
            end: "Present",
            location: "Delhi, India",
            summary: "Enterprise GenAI for business automation and decision support, built on Azure AI Foundry.",
            points: [
                "Evaluating LLMs through Azure AI Foundry and picking models per use case on response quality, latency and cost.",
                "Cutting the running cost of existing AI solutions by replacing suitable LLM-heavy components with traditional ML, without losing quality.",
                "Building an AI inventory platform: demand forecasting, dynamic stock thresholds, inventory-risk intelligence and replenishment recommendations.",
                "Shipped recommendation workflows for stock transfer, dealer rebalance and procurement, so planners can act on shortages and excess stock.",
                "Integrating ML inference, FastAPI services and interactive dashboards end to end.",
                "Working on real-time AI voice-call agents with low-latency, reliable multi-turn conversations.",
                "Running QA and structured evaluation on AI systems to find edge cases, response-quality issues and failure modes.",
            ],
            stack: ["Azure AI Foundry", "LLMs", "FastAPI", "Forecasting", "Voice agents"],
        },
        {
            role: "Freelance AI Developer",
            company: "NexAdvent Digital Solutions",
            start: "Feb 2026",
            end: "Mar 2026",
            location: "Remote",
            summary: "Designed and shipped HairTry, a virtual hair-colour try-on for the web.",
            points: [
                "Built real-time hair segmentation with a custom TinyHair v2 model, working from both webcam and photo upload.",
                "Wired model inference into the web interface for a smooth live preview.",
                "Delivered colour intensity, shade selection, before/after comparison and one-click export, then deployed the demo on Netlify.",
            ],
            stack: ["Segmentation", "TinyHair v2", "React", "Netlify"],
        },
        {
            role: "AI & ML Trainee",
            company: "ShapeMySkills Pvt. Ltd.",
            start: "Jun 2025",
            end: "Jul 2025",
            location: "New Delhi, India",
            summary: "Forecasting, image classification and object detection projects.",
            points: [
                "Built rental-demand forecasting models that reached 85%+ prediction accuracy.",
                "Trained CNN image classifiers on CIFAR-10 and a YOLOv8 waste-classification system.",
                "Improved models through preprocessing, hyperparameter tuning and code reviews.",
            ],
            stack: ["scikit-learn", "CNNs", "YOLOv8", "TensorFlow"],
        },
    ] as Experience[],
    // Internal client work at Mastek: no public code or demo.
    mastekProjects: [
        {
            title: "AI Product Search",
            blurb: "Hybrid RAG search that finds every part you need for what you want to build.",
            points: [
                "Search by goal, not by part name: ask for parts to build a drone and get every product used to build one.",
                "Finds the right products even when the search words never appear in their names.",
                "Hybrid retrieval: keyword and semantic search combined.",
            ],
            tech: ["Hybrid RAG", "Semantic search", "Keyword search", "LLMs"],
        },
        {
            title: "Talent Nebula",
            blurb: "An AI interview platform with a conversational voice bot and a call assistant.",
            points: [
                "Conversational voice bot that talks with candidates.",
                "Call assistant that phones candidates and confirms their interviews automatically.",
            ],
            tech: ["Voice agents", "Conversational AI", "Voice calls"],
        },
        {
            title: "Ambient Listening AI",
            blurb: "Listens to a consultation and writes up the whole conversation as a report.",
            points: [
                "Real-time transcription of the full conversation between doctor, patient and family.",
                "Turns the conversation into a complete report.",
            ],
            tech: ["Real-time transcription", "Speech-to-text", "LLM reports", "Healthcare"],
        },
        {
            title: "AI-Powered Hospital Dashboard",
            blurb: "OPD patient forecasting with a built-in AI assistant for analysis.",
            points: [
                "Forecasts OPD patient numbers.",
                "AI assistant built into the dashboard to analyse the data.",
            ],
            tech: ["Forecasting", "Dashboards", "AI assistant", "Healthcare"],
        },
        {
            title: "Patient Information Collector",
            blurb: "A human-like voice bot that checks patients in before they see the doctor.",
            points: [
                "Patients talk to a natural, human-like conversation bot in the hospital and give their details before the consultation.",
                "Hands each patient a token number.",
                "Sends the patient's information straight to the doctor's desk.",
            ],
            tech: ["Voice agents", "Conversational AI", "Healthcare"],
        },
    ] as Project[],
    projects: [
        {
            title: "Enterprise Hybrid RAG",
            blurb: "Keyword and semantic search fused into one retrieval pipeline for enterprise knowledge.",
            points: [
                "BM25 and vector search combined with rank fusion.",
                "Modular ingestion, embedding, retrieval and fusion, ready to grow into corrective and agentic retrieval.",
                "Quality gates with pytest, Ruff and mypy; served through FastAPI.",
            ],
            tech: ["FastAPI", "BM25", "Vector search", "Sentence Transformers"],
            date: "Sep 2026",
            link: "https://github.com/Harshit4705",
            linkLabel: "GitHub",
        },
        {
            title: "AI-Researcher",
            blurb: "A research assistant that answers from your own PDFs, with citations.",
            points: [
                "Project-specific PDF workspaces and conversational document analysis.",
                "Grounded RAG answers over FAISS with citation tracking.",
                "FastAPI backend with a Next.js frontend.",
            ],
            tech: ["FastAPI", "LangChain", "Next.js", "FAISS"],
            date: "Nov 2025",
            link: "https://github.com/Harshit4705/AI-Researcher",
            linkLabel: "GitHub",
            image: "/project-researcher.png",
        },
        {
            title: "Code Review Agent",
            blurb: "A multi-step agent that reviews repositories for security and quality issues.",
            points: [
                "LangGraph orchestrates the analysis steps.",
                "Flags vulnerabilities, code-quality problems and best-practice gaps.",
                "Repository-aware through the GitHub API.",
            ],
            tech: ["LangGraph", "Static analysis", "GitHub API"],
            date: "Aug 2025",
            link: "https://github.com/Harshit4705/Code-Review-Agent",
            linkLabel: "GitHub",
            image: "/project-code-review.png",
        },
        {
            title: "Custom GPT Language Model",
            blurb: "A transformer language model written from scratch and trained on TinyStories.",
            points: [
                "Attention, positional encoding and training loop implemented by hand in PyTorch.",
                "Interactive Gradio demo on Hugging Face Spaces.",
            ],
            tech: ["PyTorch", "Transformers", "Hugging Face"],
            date: "Jun 2025",
            link: "https://huggingface.co/spaces/Harshit4705/AI-Story-Generator",
            linkLabel: "Live demo",
            image: "/project-story.png",
        },
        {
            title: "HairTry",
            blurb: "Try a new hair colour live on webcam, powered by real-time segmentation.",
            points: [
                "Custom TinyHair v2 model for precise hair-region masks.",
                "Shade, intensity, before/after slider and export.",
            ],
            tech: ["Computer vision", "Segmentation", "React"],
            date: "Mar 2026",
            link: "https://incomparable-shortbread-e533df.netlify.app",
            linkLabel: "Live demo",
            image: "/project-hairtry.png",
        },
    ] as Project[],
    skills: [
        { group: "AI/ML & GenAI", items: ["PyTorch", "TensorFlow", "scikit-learn", "LangChain", "LangGraph", "Transformers", "Hugging Face", "YOLOv8", "RAG", "Agentic AI"] },
        { group: "Cloud & LLM", items: ["Azure AI Foundry", "Gemini API", "Groq API", "Prompt engineering", "Model evaluation"] },
        { group: "Backend & data", items: ["FastAPI", "REST APIs", "WebSocket", "FAISS", "ChromaDB", "MongoDB", "PostgreSQL"] },
        { group: "Frontend", items: ["Next.js", "React", "Tailwind CSS", "Streamlit", "Gradio"] },
        { group: "Languages", items: ["Python", "TypeScript", "JavaScript", "SQL", "HTML/CSS"] },
        { group: "Tools", items: ["Git", "Postman", "VS Code", "WSL", "PuTTY", "MongoDB Compass", "pgAdmin"] },
    ],
    education: [
        {
            school: "Institute of Information Technology and Management (GGSIPU)",
            degree: "Bachelor of Computer Applications",
            date: "2023 – 2026",
            score: "CGPA 8.38/10",
        },
        {
            school: "Maharaja Agrasen Model School, Pitampura",
            degree: "Senior Secondary (12th)",
            date: "2022 – 2023",
            score: "86%",
        },
    ],
    achievements: [
        { title: "1st place, GenAI Hackathon", org: "IIT Delhi", date: "Jan 2025" },
        { title: "Winner, Execute AI Innovation Competition", org: "IITM Janakpuri", date: "Mar 2025" },
        { title: "Top 100 finalist, Execute 4.0 Hackathon", org: "DTU", date: "Mar 2025" },
    ],
};
