
import React, { useState, useCallback, useMemo } from 'react';
import { GameState, Chapter, Difficulty, AnswerStatus } from './types';
import { chapters } from './data';
import Header from './components/Header';
import ChapterSelect from './components/ChapterSelect';
import DifficultySelect from './components/DifficultySelect';
import QuizCard from './components/QuizCard';
import Results from './components/Results';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.HOME);
  const [currentChapter, setCurrentChapter] = useState<Chapter | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [hintsRemaining, setHintsRemaining] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);
  const [answers, setAnswers] = useState<AnswerStatus[]>([]);

  // Derived quiz questions based on difficulty
  const activeQuestions = useMemo(() => {
    if (!currentChapter || !selectedDifficulty) return [];
    return currentChapter.questions[selectedDifficulty];
  }, [currentChapter, selectedDifficulty]);

  const selectChapter = useCallback((chapter: Chapter) => {
    setCurrentChapter(chapter);
    setGameState(GameState.DIFFICULTY_SELECT);
  }, []);

  const selectDifficulty = useCallback((difficulty: Difficulty) => {
    setSelectedDifficulty(difficulty);
    setCurrentQuestionIndex(0);
    setScore(0);
    setSkippedCount(0);
    setAnswers([]);
    
    // Set starting hints based on difficulty (Doubled as requested)
    let startHints = 0;
    if (difficulty === Difficulty.EASY) startHints = 10;
    else if (difficulty === Difficulty.MEDIUM) startHints = 6;
    else if (difficulty === Difficulty.HARD) startHints = 2;
    setHintsRemaining(startHints);
    
    setGameState(GameState.QUIZ);
  }, []);

  const handleAnswer = useCallback((isCorrect: boolean) => {
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    setAnswers(prev => [...prev, isCorrect ? 'correct' : 'incorrect']);

    if (activeQuestions && currentQuestionIndex < activeQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setGameState(GameState.RESULTS);
    }
  }, [activeQuestions, currentQuestionIndex]);

  const handleSkip = useCallback(() => {
    setSkippedCount(prev => prev + 1);
    setAnswers(prev => [...prev, 'skipped']);
    
    if (activeQuestions && currentQuestionIndex < activeQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setGameState(GameState.RESULTS);
    }
  }, [activeQuestions, currentQuestionIndex]);

  const handleUseHint = useCallback(() => {
    setHintsRemaining(prev => Math.max(0, prev - 1));
  }, []);

  const goHome = useCallback(() => {
    setGameState(GameState.HOME);
    setCurrentChapter(null);
    setSelectedDifficulty(null);
    setScore(0);
    setHintsRemaining(0);
    setSkippedCount(0);
    setAnswers([]);
  }, []);

  const goBackToChapters = useCallback(() => {
    setGameState(GameState.HOME);
    setCurrentChapter(null);
  }, []);

  const resetQuiz = useCallback(() => {
    if (selectedDifficulty) {
      selectDifficulty(selectedDifficulty);
    }
  }, [selectedDifficulty, selectDifficulty]);

  const totalPossible = activeQuestions.length - skippedCount;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header 
        score={score} 
        totalPossible={totalPossible}
        difficulty={selectedDifficulty}
        onHomeClick={goHome}
      />

      <main className="max-w-6xl mx-auto py-6">
        {gameState === GameState.HOME && (
          <ChapterSelect 
            chapters={chapters} 
            onSelect={selectChapter} 
          />
        )}

        {gameState === GameState.DIFFICULTY_SELECT && currentChapter && (
          <DifficultySelect 
            chapterTitle={currentChapter.title}
            onSelect={selectDifficulty}
            onBack={goBackToChapters}
          />
        )}

        {gameState === GameState.QUIZ && currentChapter && activeQuestions[currentQuestionIndex] && (
          <QuizCard 
            question={activeQuestions[currentQuestionIndex]}
            questionIndex={currentQuestionIndex}
            totalQuestions={activeQuestions.length}
            hintsRemaining={hintsRemaining}
            onAnswer={handleAnswer}
            onUseHint={handleUseHint}
            onSkip={handleSkip}
          />
        )}

        {gameState === GameState.RESULTS && currentChapter && selectedDifficulty && (
          <Results 
            score={score}
            total={totalPossible}
            chapterTitle={currentChapter.title}
            difficulty={selectedDifficulty}
            answers={answers}
            questions={activeQuestions}
            onRetry={resetQuiz}
            onHome={goHome}
          />
        )}
      </main>

      <footer className="mt-12 py-8 text-center text-gray-400 text-xs border-t border-gray-100">
        <p>© {new Date().getFullYear()} EduQuiz Explorer. Created for Educational Fun.</p>
      </footer>
    </div>
  );
};

export default App;
