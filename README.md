# Visual AI Tutor

An interactive learning platform where students learn through visual challenges powered by AI. Students can either draw on a digital canvas or upload photos of physical models to receive instant AI feedback on their understanding of complex topics.

## ✨ Features

- **AI-Powered Learning**: Generate personalized visual challenges for any topic using GPT-4
- **Dual Creation Modes**: 
  - Digital canvas with drawing tools (react-konva)
  - Photo upload for physical models
- **Real-time Feedback**: AI vision analysis provides instant feedback and suggestions
- **Progressive Learning**: Step-by-step challenges that build understanding
- **Modern UI**: Clean, educational design with Tailwind CSS

## 🚀 Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Canvas**: react-konva + Konva.js
- **AI**: OpenAI GPT-4 Vision API
- **Icons**: Lucide React

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd visual-ai-tutor
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.local.example .env.local
   ```
   
   Edit `.env.local` and add your API keys:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   Visit [http://localhost:3000](http://localhost:3000)

## 🎯 How It Works

### 1. Topic Input
Students enter any topic they want to learn about (e.g., "The structure of an atom", "How photosynthesis works")

### 2. AI Challenge Generation
The AI creates a multi-step visual learning challenge tailored to the topic, including:
- Progressive steps with clear instructions
- Hints and learning objectives
- Validation criteria for each step

### 3. Visual Creation
For each step, students can either:
- **Draw on Digital Canvas**: Use drawing tools (pen, brush, shapes) with color selection
- **Upload Photos**: Take pictures of physical models, drawings, or creations

### 4. AI Feedback
GPT-4 Vision analyzes the student's work and provides:
- Validation of correctness
- Constructive feedback
- Specific suggestions for improvement
- Progress tracking

## 🎨 Components Architecture

```
components/
├── TutorInterface.tsx    # Main wrapper with split-screen layout
├── CanvasBoard.tsx       # Drawing canvas with tools and photo upload
└── StepManager.tsx       # Sidebar with progress and instructions
```

### TutorInterface.tsx
- Main application wrapper
- State management for the entire learning session
- Handles topic input and challenge generation
- Coordinates between components

### CanvasBoard.tsx
- Interactive drawing canvas using react-konva
- Drawing tools (pen, brush, eraser, shapes)
- Color palette and stroke width controls
- Photo upload functionality with drag-and-drop
- Canvas export and submission

### StepManager.tsx
- Progress tracking and visualization
- Step-by-step instructions display
- Hints and learning objectives
- Real-time feedback display
- Completion celebration

## 🔌 API Routes

### `/api/generate-steps`
Generates a structured learning challenge for any topic
- **Input**: Topic, difficulty level, step count
- **Output**: Challenge with progressive steps and validation criteria

### `/api/vision`
Analyzes student work using AI vision
- **Input**: Image data (canvas or uploaded photo), validation prompt
- **Output**: Feedback, score, suggestions, and correctness validation

## 🎨 Design System

The application uses a carefully crafted color palette optimized for educational use:

- **Primary**: Blue tones for interface elements
- **Secondary**: Neutral grays for content
- **Accent**: Indigo for interactive elements
- **Success**: Green for positive feedback
- **Warning**: Amber for improvement areas
- **Error**: Red for issues

## 📱 Responsive Design

The interface adapts to different screen sizes:
- Desktop: Full split-screen layout
- Tablet: Collapsible sidebar
- Mobile: Stack layout with tab navigation

## 🔧 Configuration

### Drawing Tools Configuration
Modify tool settings in `lib/utils.ts`:
```typescript
export const DRAWING_TOOLS = [
  { name: 'Pen', type: 'pen', color: '#000000', size: 2, icon: 'Pen' },
  // Add or modify tools
];
```

### Color Palette
Customize colors in `tailwind.config.js` under theme colors.

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically

### Manual Deployment
```bash
npm run build
npm start
```

## 📝 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | Your OpenAI API key for GPT-4 Vision | Yes |
| `NEXT_PUBLIC_APP_URL` | Your app URL (for CORS) | No |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- OpenAI for GPT-4 Vision API
- Konva.js for canvas functionality
- Tailwind CSS for styling system
- Lucide for beautiful icons

## 📞 Support

For support, please open an issue in the GitHub repository or contact the development team.

---

**Happy Learning! 🎓✨**