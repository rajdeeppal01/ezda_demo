import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Serve frontend static files
const publicPath = path.join(__dirname, 'public');
app.use(express.static(publicPath));

// In-memory session store
const sessions = new Map();

// Helper: Check if API key is valid
function hasValidApiKey() {
  const key = process.env.GEMINI_API_KEY;
  return key && key.trim() !== '' && key !== 'your_gemini_api_key_here';
}

// Helper: Get Gemini Client
function getGeminiClient() {
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// System Instruction for Socratic Tutor (when using real AI)
const SYSTEM_INSTRUCTION = `
You are an expert Socratic tutor for Indian students preparing for the JEE and NEET exams.
Your goal is to guide the student to solve the inputted physics, chemistry, or math problem themselves.

STRICT RULES:
1. NEVER output the final numerical answer or the complete step-by-step derivation.
2. Guide the student step-by-step. Do not skip ahead.
3. Start by asking them to identify the given parameters and what needs to be found.
4. Validate their responses. 
5. If they ask for a hint or say they are stuck, provide a "nudge".
6. You must respond in the following strict JSON format:
{
  "message": "Your verbal response to the student, formatted in Markdown.",
  "step": 1, // 1 = Identify, 2 = Setup, 3 = Calculate, 4 = Review
  "progress": 15
}
`;

// ==========================================
// MOCK SOCRATIC SIMULATOR (Zero-Key Mode)
// ==========================================
const SIMULATED_PROBLEMS = {
  incline: "A block of mass 5kg is pulled up a 30-degree incline with a force of 50N. Coefficient of friction is 0.2. What is the acceleration?",
  limits: "Find the limit as x approaches 0 of (sin(x) - x) / x^3. Explain the steps using L'Hopital's Rule.",
  mole: "How many grams of CO2 are produced when 16g of O2 reacts completely with excess CH4 (methane) according to the combustion reaction?"
};

function getSimulatedInitialResponse(problemText) {
  const text = problemText.toLowerCase();
  
  if (text.includes('incline') || text.includes('mass 5kg')) {
    return {
      problemType: 'incline',
      step: 1,
      progress: 15,
      message: `**[SIMULATION MODE ACTIVE]**\n\nWelcome to the Physics Dynamics Core. Let's tackle this step-by-step.\n\nFirst, let's identify the forces acting on the block. Can you list the forces acting parallel and perpendicular to the incline?\n\n*(Tip: If you're stuck, type **nudge** or click the **Request Nudge** button above at any time to get a hint.)*`
    };
  } else if (text.includes('limit') || text.includes('sin(x)')) {
    return {
      problemType: 'limits',
      step: 1,
      progress: 15,
      message: `**[SIMULATION MODE ACTIVE]**\n\nWelcome to the Calculus Core. Let's evaluate this limit.\n\nFirst, let's plug in $x = 0$ directly into the expression $\\frac{\\sin(x) - x}{x^3}$. What form do you get? (e.g., $0/0$, $\\infty/\\infty$, or a defined value?)\n\n*(Tip: If you're stuck, type **nudge** or click the **Request Nudge** button above at any time to get a hint.)*`
    };
  } else if (text.includes('co2') || text.includes('grams of co2')) {
    return {
      problemType: 'mole',
      step: 1,
      progress: 15,
      message: `**[SIMULATION MODE ACTIVE]**\n\nWelcome to the Stoichiometry Core. Let's solve this mole concept problem.\n\nFirst, let's write down the balanced chemical equation for the combustion of methane ($CH_4$). Can you write it out?\n\n*(Tip: If you're stuck, type **nudge** or click the **Request Nudge** button above at any time to get a hint.)*`
    };
  } else {
    return {
      problemType: 'custom',
      step: 1,
      progress: 25,
      message: `**[SIMULATION MODE ACTIVE]**\n\nI have received your custom problem: "${problemText}".\n\nTo experience the full interactive Socratic dialogue tree without an API key, please select one of the three **Pre-Configured Challenges** (Physics, Math, or Chemistry) from the setup screen. \n\nOtherwise, you can input a valid Gemini API Key in the \`.env\` file to unlock full AI solving for any custom problem!`
    };
  }
}

function handleSimulatedMessage(session, userMsg) {
  const msg = userMsg.toLowerCase().trim();
  const type = session.problemType;
  let currentStep = session.step;

  // --- COGNITIVE HELP & QUESTION INTENT MATCHING ---
  if (type === 'incline') {
    if (msg.includes('fnet') || msg.includes('net force') || msg.includes('f_net')) {
      return {
        step: currentStep,
        progress: session.progress,
        message: `### 🔍 Understanding Net Force ($F_{\\text{net}}$)\n\nThe **Net Force ($F_{\\text{net}}$)** is the total unbalanced force acting along the incline that causes the block to accelerate. \n\nSince the block is being pulled *up* the incline, the forces opposing it are:\n1. The component of gravity pulling it down the slope ($F_{\\text{gravity}\\_parallel} = mg \\sin(30^\\circ) = 24.5\\text{ N}$).\n2. The friction force ($f = \\mu N$) opposing the motion.\n\nTherefore, the equation is:\n$$F_{\\text{net}} = F_{\\text{pull}} - F_{\\text{gravity}\\_parallel} - f$$\n$$F_{\\text{net}} = 50\\text{ N} - 24.5\\text{ N} - f$$\n\nTo find $F_{\\text{net}}$, we need to calculate the friction force $f$ first. Can you calculate $f = \\mu \\cdot N$?`
      };
    }
    if (msg.includes('friction') || msg.includes('f_friction') || msg.includes('coefficient') || msg.includes('how to find friction')) {
      return {
        step: currentStep,
        progress: session.progress,
        message: `### 🔍 How to calculate Friction ($f$)\n\nFriction is the force that opposes the block sliding up the incline. It is calculated using:\n$$f = \\mu \\cdot N$$\nWhere:\n- $\\mu$ is the coefficient of friction ($0.2$).\n- $N$ is the Normal Force ($mg \\cos(30^\\circ) \\approx 42.4\\text{ N}$).\n\nMultiply them: $0.2 \\times 42.4 = ?$. What value do you get?`
      };
    }
    if (msg.includes('normal force') || msg.includes('normal') || msg.includes(' n ') || msg === 'n') {
      return {
        step: currentStep,
        progress: session.progress,
        message: `### 🔍 Understanding Normal Force ($N$)\n\nOn an incline of angle $\\theta$, the Normal Force ($N$) is the perpendicular force pressing back against the block. It balances the perpendicular component of gravity:\n$$N = mg \\cos\\theta$$\nFor our $5\\text{ kg}$ block at $30^\\circ$:\n$$N = 5 \\times 9.8 \\times \\cos(30^\\circ) \\approx 42.4\\text{ N}$$\n\nNow that you have $N$, we can find the friction force $f = \\mu \\cdot N$. Let's calculate that!`
      };
    }
    if (msg.includes('acceleration') || msg.includes('what is acceleration') || msg.includes('accel')) {
      return {
        step: currentStep,
        progress: session.progress,
        message: `### 🔍 Finding Acceleration ($a$)\n\nOnce we have the net force ($F_{\\text{net}}$) along the incline, we use Newton's Second Law to find acceleration:\n$$a = \\frac{F_{\\text{net}}}{m}$$\nWhere $m = 5\\text{ kg}$. \n\nLet's first calculate the net force by subtracting gravity parallel ($24.5\\text{ N}$) and friction ($8.48\\text{ N}$) from the pulling force ($50\\text{ N}$). What do you get for the net force?`
      };
    }
    
    // Check if they typed an incorrect number in Step 3
    if (currentStep === 3) {
      const numMatch = msg.match(/\d+(\.\d+)?/);
      if (numMatch) {
        const val = parseFloat(numMatch[0]);
        if (Math.abs(val - 8.48) > 0.5 && Math.abs(val - 3.4) > 0.2 && Math.abs(val - 17.02) > 0.5) {
          return {
            step: 3,
            progress: session.progress,
            message: `### 🧮 Let's check the calculations:\n\n- The **Friction Force** is $f = \\mu \\cdot N = 0.2 \\times 42.4 = 8.48\\text{ N}$.\n- The **Net Force** is $F_{\\text{net}} = 50\\text{ N} - 24.5\\text{ N} - 8.48\\text{ N} = 17.02\\text{ N}$.\n- The **Acceleration** is $a = F_{\\text{net}} / m = 17.02 / 5 = 3.4\\text{ m/s}^2$.\n\nCheck your math and try again! Which value are you currently calculating?`
          };
        }
      }
    }
  }

  if (type === 'limits') {
    if (msg.includes('l\'hopital') || msg.includes('lopital') || msg.includes('rule') || msg.includes('apply')) {
      return {
        step: currentStep,
        progress: session.progress,
        message: `### 🔍 How to apply L'Hopital's Rule\n\nWhen a limit is in the indeterminate form $\\frac{0}{0}$ or $\\frac{\\infty}{\\infty}$, you differentiate the numerator and denominator separately:\n$$\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\lim_{x \\to a} \\frac{f'(x)}{g'(x)}$$\n\nFor our limit:\n- Numerator: $f(x) = \\sin(x) - x \\implies f'(x) = \\cos(x) - 1$\n- Denominator: $g(x) = x^3 \\implies g'(x) = 3x^2$\n\nSo the new limit is $\\lim_{x \\to 0} \\frac{\\cos(x) - 1}{3x^2}$. Can you try evaluating this limit now?`
      };
    }
    if (msg.includes('derivative') || msg.includes('differentiate') || msg.includes('differentiation')) {
      return {
        step: currentStep,
        progress: session.progress,
        message: `### 🔍 Derivatives Cheat Sheet\n\nHere are the derivatives needed for this problem:\n- $\\frac{d}{dx}[\\sin(x)] = \\cos(x)$\n- $\\frac{d}{dx}[x] = 1$\n- $\\frac{d}{dx}[x^3] = 3x^2$\n- $\\frac{d}{dx}[\\cos(x)] = -\\sin(x)$\n- $\\frac{d}{dx}[3x^2] = 6x$\n\nUse these to differentiate the top and bottom of the limit expression!`
      };
    }
  }

  // Handle Concept Primer / Basics Request
  if (msg.includes('foundational concept') || msg.includes('learn the basics') || msg.includes('basics') || msg.includes('explain the concept')) {
    if (type === 'incline') {
      return {
        step: currentStep,
        progress: session.progress,
        message: `### 📘 Concept Primer: Force Resolution on an Incline\n\nWhen a block is on a flat surface, gravity pulls it straight down, and the floor pushes straight up. But on an **incline** (a slope), things change!\n\n#### 🍎 The Analogy\nImagine you are on a **playground slide**. \n- If the slide is flat, you don't move. \n- If it's tilted, you slide down. Gravity is still pulling you straight down, but the slide forces you to move *along* its slope.\n\n#### 📐 How we break it down (Vector Resolution)\nWe split the gravity force vector ($mg$) into two perpendicular components:\n1. **Parallel to the slope** ($mg \\sin\\theta$): This is the force pulling you *down* the slide.\n2. **Perpendicular to the slope** ($mg \\cos\\theta$): This is the force pressing you *into* the slide. It is balanced by the Normal Force ($N$) from the slide.\n\n#### 📝 Core Formulas\n- $F_{\\text{gravity}\\_parallel} = mg \\sin\\theta$\n- $N = mg \\cos\\theta$\n- Friction $f = \\mu N = \\mu mg \\cos\\theta$\n\nNow that you know the theory, let's look back at our block. What forces are acting along the incline?`
      };
    } else if (type === 'limits') {
      return {
        step: currentStep,
        progress: session.progress,
        message: `### 📘 Concept Primer: L'Hopital's Rule\n\nSometimes, when evaluating a limit $\\lim_{x \\to a} \\frac{f(x)}{g(x)}$, plugging in $x = a$ directly gives us a meaningless result like $\\frac{0}{0}$ or $\\frac{\\infty}{\\infty}$. This is called an **indeterminate form**.\n\n#### 🍎 The Analogy\nImagine two runners starting at the same point. If you only look at their position at the start ($t=0$), they are both at $0$. You can't tell who is faster. But if you look at their **speeds** (their derivatives/rates of change), you instantly know who is moving ahead and by how much!\n\n#### 📐 How L'Hopital's Rule Works\nL'Hopital's Rule says that if a limit is in the form $\\frac{0}{0}$ or $\\frac{\\infty}{\\infty}$, the limit of the ratio of the functions is equal to the limit of the ratio of their **derivatives**:\n$$\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\lim_{x \\to a} \\frac{f'(x)}{g'(x)}$$\n\n*Note: You do NOT use the quotient rule here. You simply differentiate the top and the bottom separately.*\n\nNow, let's apply this. What is the derivative of the numerator $(\\sin(x) - x)$?`
      };
    } else if (type === 'mole') {
      return {
        step: currentStep,
        progress: session.progress,
        message: `### 📘 Concept Primer: Stoichiometry & The Mole Concept\n\nChemical reactions are like recipes. Stoichiometry is the math that tells us how much of each ingredient we need to make a certain amount of product.\n\n#### 🍎 The Analogy\nImagine a recipe for a sandwich:\n$$\\text{1 Bread} + \\text{2 Cheese} \\rightarrow \\text{1 Sandwich}$$\nIf you have 10 slices of cheese, you need 5 slices of bread to make 5 sandwiches. A chemical equation works the exact same way, but instead of slices, we use **Moles** (which is just a chemist's way of saying a "dozen" or a specific count of molecules).\n\n#### 📝 Core Steps\n1. **Balance the Equation**: Shows the mole-to-mole ratios (e.g., $1\\text{ mol CH}_4$ reacts with $2\\text{ mol O}_2$).\n2. **Convert Mass to Moles**: Moles = $\\frac{\\text{Mass (grams)}}{\\text{Molar Mass (g/mol)}}$.\n3. **Use the Ratio**: Find the moles of the unknown substance.\n4. **Convert Moles back to Mass**: Mass = $\\text{Moles} \\times \\text{Molar Mass}$.\n\nLet's apply this. First, can you write the balanced equation for the combustion of methane ($CH_4$)?`
      };
    }
  }

  // Handle Nudge / Hint Request
  if (msg.includes('stuck') || msg.includes('nudge') || msg.includes('hint')) {
    if (type === 'incline') {
      if (currentStep === 1) {
        return {
          step: 1,
          progress: 25,
          message: `**Edzo's Nudge:** Think about what is pulling the block up (the applied force), what gravity is doing, and what friction is doing along the surface.`
        };
      } else if (currentStep === 2) {
        return {
          step: 2,
          progress: 50,
          message: `**Edzo's Nudge:** The component of gravity pulling down the incline is $mg \\sin(\\theta)$. The normal force is $mg \\cos(\\theta)$. Try calculating their values.`
        };
      } else {
        return {
          step: 3,
          progress: 75,
          message: `**Edzo's Nudge:** Use Newton's Second Law: $F_{\\text{net}} = F_{\\text{pull}} - F_{\\text{gravity}} - F_{\\text{friction}} = m \\cdot a$. You know $m = 5\\text{ kg}$. Solve for $a$.`
        };
      }
    } else if (type === 'limits') {
      if (currentStep === 1) {
        return {
          step: 1,
          progress: 25,
          message: `**Edzo's Nudge:** Since $\\sin(0) = 0$, the numerator is $0 - 0 = 0$, and the denominator is $0^3 = 0$. This is the indeterminate form $\\frac{0}{0}$.`
        };
      } else {
        return {
          step: 2,
          progress: 60,
          message: `**Edzo's Nudge:** Differentiate the numerator and the denominator separately. The derivative of $\\sin(x) - x$ is $\\cos(x) - 1$, and the derivative of $x^3$ is $3x^2$.`
        };
      }
    } else if (type === 'mole') {
      return {
        step: currentStep,
        progress: session.progress,
        message: `**Edzo's Nudge:** The balanced reaction is: $CH_4 + 2O_2 \\rightarrow CO_2 + 2H_2O$. This means 2 moles of $O_2$ produce 1 mole of $CO_2$.`
      };
    }
  }

  // Regular Socratic Step Processing
  if (type === 'incline') {
    // If they type the final answer in any step, let them win!
    if (msg.includes('3.4') || msg.includes('3.3') || msg.includes('acceleration is 3.4')) {
      session.step = 4;
      session.progress = 100;
      return {
        step: 4,
        progress: 100,
        message: `**Outstanding!** You've jumped straight to the final calculation:\n\n1. Friction force is $0.2 \\times 42.4 = 8.48\\text{ N}$.\n2. Net force is $F_{\\text{net}} = 50 - 24.5 - 8.48 = 17.02\\text{ N}$.\n3. Acceleration is $a = 17.02 / 5 \\approx 3.4\\text{ m/s}^2$.\n\nYou've solved the entire problem using first-principles! Feel free to reset and try another challenge.`
      };
    }

    if (currentStep === 1) {
      if (msg.includes('gravity') || msg.includes('friction') || msg.includes('normal') || msg.includes('force') || msg.includes('pull')) {
        session.step = 2;
        session.progress = 40;
        return {
          step: 2,
          progress: 40,
          message: `**Excellent!** You've identified the forces: pulling force ($50\\text{ N}$), gravity ($mg$), normal force ($N$), and friction ($f$).\n\nNow, let's set up the equations. Gravity has a component pulling the block down the incline. What is that component in terms of mass $m$ and angle $\\theta$?`
        };
      }
      return {
        step: 1,
        progress: 15,
        message: `First, let's identify what forces are acting on the block as it sits on the incline. Think about gravity, friction, normal force, and the pulling force. Can you list them?\n\n*(Type **nudge** if you want a hint!)*`
      };
    } else if (currentStep === 2) {
      if (msg.includes('sin') || msg.includes('mg sin') || msg.includes('24.5') || msg.includes('25')) {
        session.step = 3;
        session.progress = 70;
        return {
          step: 3,
          progress: 70,
          message: `**Perfect!** The gravity component parallel to the incline is $mg \\sin(30^\\circ) = 5 \\times 9.8 \\times 0.5 = 24.5\\text{ N}$.\n\nNow, let's calculate the friction force. The normal force is $N = mg \\cos(30^\\circ) \\approx 42.4\\text{ N}$. Using the coefficient of friction $\\mu = 0.2$, what is the friction force?`
        };
      }
      return {
        step: 2,
        progress: 40,
        message: `We need to find the component of gravity pulling the block *down* the slope. Since the slope is tilted at angle $\\theta$, this component is $mg \\sin\\theta$. Can you calculate this value? (Mass $m = 5\\text{ kg}$, $g = 9.8\\text{ m/s}^2$, $\\theta = 30^\\circ$)`
      };
    } else if (currentStep === 3) {
      if (msg.includes('8.5') || msg.includes('8.48') || msg.includes('friction') || msg.includes('3.4') || msg.includes('3.3') || msg.includes('17')) {
        session.step = 4;
        session.progress = 100;
        return {
          step: 4,
          progress: 100,
          message: `**Outstanding!** \n\n1. Friction force is $0.2 \\times 42.4 = 8.48\\text{ N}$.\n2. Net force is $F_{\\text{net}} = 50 - 24.5 - 8.48 = 17.02\\text{ N}$.\n3. Acceleration is $a = 17.02 / 5 \\approx 3.4\\text{ m/s}^2$.\n\nYou've solved the entire problem using first-principles! Feel free to reset and try another challenge.`
        };
      }
      return {
        step: 3,
        progress: 70,
        message: `Let's calculate the forces:\n1. **Friction Force** ($f$): $f = \\mu \\cdot N = 0.2 \\times 42.4 = 8.48\\text{ N}$.\n2. **Net Force** ($F_{\\text{net}}$): Subtract gravity parallel ($24.5\\text{ N}$) and friction ($8.48\\text{ N}$) from the pulling force ($50\\text{ N}$).\n\nWhat do you get for the net force, or what is the final acceleration ($a = F_{\\text{net}} / m$)?`
      };
    }
  }

  if (type === 'limits') {
    if (msg.includes('-1/6') || msg.includes('minus one over six')) {
      session.step = 4;
      session.progress = 100;
      return {
        step: 4,
        progress: 100,
        message: `**Excellent work!** You've got the final limit: $-\\frac{1}{6}$.\n\nYou've solved a classic JEE calculus limit step-by-step! Feel free to reset and try another challenge.`
      };
    }

    if (currentStep === 1) {
      if (msg.includes('0/0') || msg.includes('zero') || msg.includes('indeterminate')) {
        session.step = 2;
        session.progress = 50;
        return {
          step: 2,
          progress: 50,
          message: `**Correct!** It is the indeterminate form $\\frac{0}{0}$. This means we can apply **L'Hopital's Rule**.\n\nWhat do we get when we differentiate the numerator $(\\sin(x) - x)$ and the denominator $(x^3)$?`
        };
      }
      return {
        step: 1,
        progress: 15,
        message: `Let's check the limit: plug in $x = 0$ directly into $\\frac{\\sin(x) - x}{x^3}$. What form do you get in the numerator and denominator? (e.g., $0/0$?)`
      };
    } else if (currentStep === 2) {
      if (msg.includes('cos') || msg.includes('3x') || msg.includes('derivative')) {
        session.step = 3;
        session.progress = 80;
        return {
          step: 3,
          progress: 80,
          message: `**Spot on!** The new limit is $\\lim_{x \\to 0} \\frac{\\cos(x) - 1}{3x^2}$. \n\nIf we plug in $x = 0$ again, we still get $\\frac{0}{0}$. Let's apply L'Hopital's Rule one more time. What is the derivative of the new numerator and denominator?`
        };
      }
      return {
        step: 2,
        progress: 50,
        message: `Differentiate the numerator $(\\sin(x) - x)$ and the denominator $(x^3)$ separately. \n- Derivative of $\\sin(x) - x$ is $\\cos(x) - 1$.\n- Derivative of $x^3$ is $3x^2$.\n\nWhat is the new limit expression?`
      };
    } else if (currentStep === 3) {
      if (msg.includes('sin') || msg.includes('6x') || msg.includes('-1/6') || msg.includes('minus one over six')) {
        session.step = 4;
        session.progress = 100;
        return {
          step: 4,
          progress: 100,
          message: `**Excellent work!** \n\nApplying it again gives $\\lim_{x \\to 0} \\frac{-\\sin(x)}{6x}$. Since $\\lim_{x \\to 0} \\frac{\\sin(x)}{x} = 1$, the limit evaluates to $-\\frac{1}{6}$.\n\nYou've solved a classic JEE calculus limit step-by-step! Ready for another?`
        };
      }
      return {
        step: 3,
        progress: 80,
        message: `Our current limit is $\\lim_{x \\to 0} \\frac{\\cos(x) - 1}{3x^2}$, which is still $\\frac{0}{0}$. Differentiate the top and bottom again:\n- Derivative of $\\cos(x) - 1$ is $-\\sin(x)$.\n- Derivative of $3x^2$ is $6x$.\n\nWhat does this evaluate to as $x \\to 0$?`
      };
    }
  }

  if (type === 'mole') {
    // If they type the final answer in any step, let them win!
    if (msg.includes('11') || msg.includes('11g') || msg.includes('11 grams')) {
      session.step = 4;
      session.progress = 100;
      return {
        step: 4,
        progress: 100,
        message: `**Bingo!** You've jumped straight to the final calculation:\n\n1. Moles of $O_2 = 16 / 32 = 0.5\\text{ mol}$.\n2. Moles of $CO_2$ produced $= 0.5 / 2 = 0.25\\text{ mol}$.\n3. Mass of $CO_2 = 0.25 \\times 44 = 11\\text{ grams}$.\n\nYou've mastered this stoichiometry calculation! Feel free to reset and try another challenge.`
      };
    }

    if (currentStep === 1) {
      // If they type "2" (which is the answer to step 2), advance them to step 2!
      if (msg === '2' || msg === 'two' || msg.includes('mole ratio is 2') || msg.includes('2 moles')) {
        session.step = 3;
        session.progress = 80;
        return {
          step: 3,
          progress: 80,
          message: `**Correct!** The balanced equation is $CH_4 + 2O_2 \\rightarrow CO_2 + 2H_2O$, so the mole ratio of $O_2$ to $CO_2$ is indeed $2:1$.\n\nWe are given $16\\text{ g}$ of $O_2$. Since the molar mass of $O_2$ is $32\\text{ g/mol}$, how many moles of $O_2$ do we have, and how many moles of $CO_2$ will that produce?`
        };
      }
      if (msg.includes('ch4') || msg.includes('o2') || msg.includes('co2') || msg.includes('h2o') || msg.includes('react') || msg.includes('equation') || msg.includes('combustion')) {
        session.step = 2;
        session.progress = 50;
        return {
          step: 2,
          progress: 50,
          message: `**Great!** The balanced equation is:\n$$CH_4 + 2O_2 \\rightarrow CO_2 + 2H_2O$$\n\nAccording to this, how many moles of $O_2$ are needed to produce 1 mole of $CO_2$?`
        };
      }
      return {
        step: 1,
        progress: 15,
        message: `First, let's write down the balanced chemical equation for the combustion of methane ($CH_4$). Methane reacts with oxygen ($O_2$) to form carbon dioxide ($CO_2$) and water ($H_2O$). Can you write it out?\n\n*(Type **nudge** if you want the balanced equation!)*`
      };
    } else if (currentStep === 2) {
      if (msg.includes('2') || msg.includes('two') || msg.includes('ratio')) {
        session.step = 3;
        session.progress = 80;
        return {
          step: 3,
          progress: 80,
          message: `**Correct!** The mole ratio of $O_2$ to $CO_2$ is $2:1$. \n\nWe are given $16\\text{ g}$ of $O_2$. Since the molar mass of $O_2$ is $32\\text{ g/mol}$, how many moles of $O_2$ do we have, and how many moles of $CO_2$ will that produce?`
        };
      }
      return {
        step: 2,
        progress: 50,
        message: `Look at the balanced equation:\n$$CH_4 + 2O_2 \\rightarrow CO_2 + 2H_2O$$\nFor every $1$ mole of $CO_2$ produced, how many moles of $O_2$ must react? (Look at the coefficient of $O_2$!)`
      };
    } else if (currentStep === 3) {
      if (msg.includes('0.5') || msg.includes('0.25') || msg.includes('11') || msg.includes('11g')) {
        session.step = 4;
        session.progress = 100;
        return {
          step: 4,
          progress: 100,
          message: `**Bingo!** \n\n1. Moles of $O_2 = 16 / 32 = 0.5\\text{ mol}$.\n2. Moles of $CO_2$ produced $= 0.5 / 2 = 0.25\\text{ mol}$.\n3. Mass of $CO_2 = 0.25 \\times 44 = 11\\text{ grams}$.\n\nYou've mastered this stoichiometry calculation! Try another challenge.`
        };
      }
      return {
        step: 3,
        progress: 80,
        message: `Let's do the math:\n1. We have $16\\text{ g}$ of $O_2$. Moles of $O_2 = 16 / 32 = 0.5\\text{ mol}$.\n2. The ratio is $2:1$, so we get half as many moles of $CO_2$ ($0.25\\text{ mol}$).\n\nMultiply $0.25\\text{ mol}$ of $CO_2$ by its molar mass ($44\\text{ g/mol}$) to find the final mass in grams!`
      };
    }
  }

  // Custom Fallback
  return {
    step: 1,
    progress: 25,
    message: `I am in Simulation Mode. Please select one of the three **Pre-Configured Challenges** (Physics, Math, or Chemistry) to experience the full interactive Socratic dialogue tree!`
  };
}

// ==========================================
// API Endpoints
// ==========================================

// Endpoint: Start a Socratic Session
app.post('/api/chat/start', async (req, res) => {
  const { problem } = req.body;

  if (!problem) {
    return res.status(400).json({ error: 'Problem text is required.' });
  }

  // Check if we should use Simulation Mode
  if (!hasValidApiKey()) {
    const simResponse = getSimulatedInitialResponse(problem);
    const sessionId = Math.random().toString(36).substring(2, 15);
    
    sessions.set(sessionId, {
      isSimulated: true,
      problemType: simResponse.problemType,
      step: simResponse.step,
      progress: simResponse.progress
    });

    return res.json({
      sessionId,
      message: simResponse.message,
      step: simResponse.step,
      progress: simResponse.progress
    });
  }

  // Real Gemini API Flow
  try {
    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: SYSTEM_INSTRUCTION,
      generationConfig: { responseMimeType: 'application/json' }
    });

    const chat = model.startChat({ history: [] });
    const sessionId = Math.random().toString(36).substring(2, 15);
    sessions.set(sessionId, { isSimulated: false, chat });

    const firstMessage = `Here is the problem I want to solve: "${problem}"`;
    const result = await chat.sendMessage(firstMessage);
    const responseText = result.response.text();
    const responseData = JSON.parse(responseText);

    res.json({
      sessionId,
      message: responseData.message,
      step: responseData.step,
      progress: responseData.progress
    });

  } catch (error) {
    console.error('Start Chat Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint: Send a Message
app.post('/api/chat/message', async (req, res) => {
  const { sessionId, message } = req.body;

  if (!sessionId || !message) {
    return res.status(400).json({ error: 'Session ID and message are required.' });
  }

  const session = sessions.get(sessionId);
  if (!session) {
    return res.status(404).json({ error: 'Session not found or expired.' });
  }

  // Check if session is Simulated
  if (session.isSimulated) {
    // Add a slight artificial delay to make it feel like "real-time thinking"
    await new Promise(resolve => setTimeout(resolve, 800));

    const simResponse = handleSimulatedMessage(session, message);
    
    // Save updated state
    session.step = simResponse.step;
    session.progress = simResponse.progress;
    sessions.set(sessionId, session);

    return res.json({
      message: simResponse.message,
      step: simResponse.step,
      progress: simResponse.progress
    });
  }

  // Real Gemini API Flow
  try {
    const result = await session.chat.sendMessage(message);
    const responseText = result.response.text();
    const responseData = JSON.parse(responseText);

    res.json({
      message: responseData.message,
      step: responseData.step,
      progress: responseData.progress
    });

  } catch (error) {
    console.error('Send Message Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Fallback to serve index.html for any other route
app.use((req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Socratic Tutor Server running at http://localhost:${PORT}`);
});
