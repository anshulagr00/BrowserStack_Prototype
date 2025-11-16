
import React, { useState, useCallback } from 'react';
import { analyzeSpike } from './services/geminiService';
import { initialUserInput, example2FA, examplePayPal } from './constants';
import { RobotIcon, CheckIcon, RestartIcon, WarningIcon, EditIcon, InfoIcon } from './components/icons';
import { markdownToHtml } from './utils/markdown';

type AppStep = 'initial' | 'analyzing' | 'reviewing' | 'creatingTasks' | 'tasksCreated';

const App: React.FC = () => {
  const [userInput, setUserInput] = useState<string>(initialUserInput);
  const [aiMarkdownResponse, setAiMarkdownResponse] = useState<string>('');
  const [subTasks, setSubTasks] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState<AppStep>('initial');
  const [error, setError] = useState<string | null>(null);
  const [isEditingReview, setIsEditingReview] = useState<boolean>(false);

  const handleRunAnalysis = useCallback(async () => {
    setCurrentStep('analyzing');
    setError(null);
    setAiMarkdownResponse('');
    setSubTasks([]);
    setIsEditingReview(false);
    try {
      const result = await analyzeSpike(userInput);
      if (result.startsWith('Error:')) {
          throw new Error(result);
      }
      setAiMarkdownResponse(result);
      setCurrentStep('reviewing');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setCurrentStep('initial');
    }
  }, [userInput]);

  const handleCreateSubTasks = useCallback(() => {
    setCurrentStep('creatingTasks');
    
    setTimeout(() => {
        const taskSectionIdentifier = '5. Suggested Technical Tasks (Draft)';
        const taskSectionIndex = aiMarkdownResponse.indexOf(taskSectionIdentifier);

        if (taskSectionIndex === -1) {
            setError('Could not find the technical tasks section in the AI response. Please ensure the report contains the line: "5. Suggested Technical Tasks (Draft)"');
            setCurrentStep('reviewing');
            return;
        }

        const taskSection = aiMarkdownResponse.substring(taskSectionIndex);
        const lines = taskSection.split('\n');
        const tasks = lines
            .map(line => line.trim())
            .filter(line => line.startsWith('* ') || line.startsWith('- '))
            .map(line => line.substring(2).trim());
        
        setSubTasks(tasks);
        setCurrentStep('tasksCreated');
    }, 500); // Simulate processing time

  }, [aiMarkdownResponse]);

  const handleStartOver = useCallback(() => {
    setCurrentStep('initial');
    setUserInput(initialUserInput);
    setAiMarkdownResponse('');
    setSubTasks([]);
    setError(null);
    setIsEditingReview(false);
  }, []);

  const renderError = () => {
      if (!error) return null;
      return (
          <div className="mt-4 p-3 flex items-center gap-3 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200" role="alert">
              <WarningIcon className="w-5 h-5 flex-shrink-0" />
              <span className="sr-only">Error</span>
              <div>{error}</div>
          </div>
      );
  }

  const renderContent = () => {
    switch(currentStep) {
        case 'analyzing':
            return (
                <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-50 rounded-lg">
                    <div className="w-16 h-16 border-4 border-blue-500 border-dashed rounded-full animate-spin"></div>
                    <p className="mt-4 text-lg font-semibold text-slate-700">Running AI Spike...</p>
                    <p className="text-sm text-slate-500">The AI assistant is analyzing the request.</p>
                </div>
            );
        case 'reviewing':
            return (
                <div>
                    {isEditingReview ? (
                        <div>
                            <label htmlFor="ai-response-editor" className="block text-sm font-medium text-gray-700 mb-2">
                                AI Spike Report (Editable Markdown)
                            </label>
                            <textarea
                                id="ai-response-editor"
                                rows={20}
                                className="w-full p-3 font-mono text-sm border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition bg-white text-black"
                                value={aiMarkdownResponse}
                                onChange={(e) => setAiMarkdownResponse(e.target.value)}
                                aria-label="Editable AI Spike Report"
                            />
                        </div>
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                AI Spike Report (Preview)
                            </label>
                            <div
                                className="w-full p-4 border border-gray-200 rounded-md bg-slate-50 overflow-y-auto prose prose-sm max-w-none"
                                dangerouslySetInnerHTML={{ __html: markdownToHtml(aiMarkdownResponse) }}
                            />
                        </div>
                    )}

                     {renderError()}

                    <div id="workflow-buttons" className={`mt-6 flex items-center ${isEditingReview ? 'justify-end' : 'justify-between'}`}>
                        {isEditingReview ? (
                             <button
                                onClick={() => setIsEditingReview(false)}
                                className="inline-flex items-center gap-2 px-4 py-2 font-semibold text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 transition-colors"
                            >
                                <CheckIcon className="w-4 h-4" />
                                Save and Preview
                            </button>
                        ) : (
                            <>
                                <button
                                    onClick={() => setIsEditingReview(true)}
                                    className="inline-flex items-center gap-2 px-4 py-2 font-semibold text-slate-700 bg-slate-200 rounded-lg shadow-sm hover:bg-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 transition-colors"
                                >
                                    <EditIcon className="w-4 h-4" />
                                    Edit Report
                                </button>
                                <button
                                    onClick={handleCreateSubTasks}
                                    className="inline-flex items-center gap-2 px-6 py-3 font-semibold text-white bg-green-600 rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-transform transform hover:scale-105"
                                >
                                    <CheckIcon className="w-5 h-5" />
                                    Looks Good, Create Sub-Tasks
                                </button>
                            </>
                        )}
                    </div>
                </div>
            );
        case 'creatingTasks':
             return (
                <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-50 rounded-lg">
                    <p className="text-lg font-semibold text-slate-700">Creating workflow...</p>
                </div>
            );
        case 'tasksCreated':
            return (
                 <div id="subtasks-container" className="p-6 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-3 mb-4">
                        <CheckIcon className="w-6 h-6 text-green-600 flex-shrink-0" />
                        <h3 className="text-xl font-bold text-green-800">Sub-Tasks Created</h3>
                    </div>
                    <div id="subtasks-list" className="space-y-3">
                        {subTasks.map((task, index) => (
                           <div key={index} className="flex items-center p-3 bg-white rounded-md shadow-sm border border-gray-200">
                                <input id={`task-${index}`} type="checkbox" className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 bg-white" />
                                <label htmlFor={`task-${index}`} className="ml-3 block text-sm font-medium text-gray-700">{task}</label>
                           </div>
                        ))}
                    </div>
                    <div className="mt-6 p-3 flex items-start gap-3 text-sm text-sky-800 rounded-lg bg-sky-50 border border-sky-200" role="alert">
                      <InfoIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold">This is a prototype.</span> In a real-world application, this step would trigger an API call to create these sub-tasks in a project management tool like Jira.
                      </div>
                    </div>
                 </div>
            );
        case 'initial':
        default:
            return null; // The initial UI is always visible below the conditional content
    }
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8 flex items-start justify-center">
      <main className="w-full max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-6 sm:p-8">
        <header className="mb-6 pb-6 border-b border-slate-200 flex justify-between items-center">
          <div>
            <p className="text-sm font-medium text-slate-500">TASK-789</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">[Spike] JIRA Ticket</h1>
          </div>
          {currentStep !== 'initial' && (
            <button
              onClick={handleStartOver}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 transition-colors"
              aria-label="Start Over"
            >
              <RestartIcon className="w-4 h-4" />
              Start Over
            </button>
          )}
        </header>

        {(currentStep === 'initial' || currentStep === 'analyzing') && (
            <div className="space-y-4">
                <label htmlFor="feature-description" className="block text-sm font-medium text-gray-700">
                    Feature Description
                </label>
                <textarea
                    id="feature-description"
                    rows={10}
                    className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition bg-white text-black"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    disabled={currentStep === 'analyzing'}
                    placeholder="Describe the feature or task to be spiked...

e.g., 'Enable Two-Factor Authentication (2FA) for all user accounts.'

e.g., 'As a user, I want to pay for my subscription using PayPal.'"
                />
                
                {renderError()}

                <div className="flex justify-between items-center">
                    <div className="flex gap-2">
                        <button
                            onClick={() => setUserInput(example2FA)}
                            disabled={currentStep === 'analyzing'}
                            className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 disabled:opacity-50 transition-colors"
                        >
                            Use 2FA Example
                        </button>
                         <button
                            onClick={() => setUserInput(examplePayPal)}
                            disabled={currentStep === 'analyzing'}
                            className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 disabled:opacity-50 transition-colors"
                        >
                            Use PayPal Example
                        </button>
                    </div>
                    <button
                        onClick={handleRunAnalysis}
                        disabled={currentStep === 'analyzing' || !userInput.trim()}
                        className="inline-flex items-center gap-2 px-6 py-3 font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all transform hover:scale-105"
                    >
                        <RobotIcon className="w-5 h-5" />
                        Run AI Spike Analysis
                    </button>
                </div>
            </div>
        )}
        
        <div className="mt-6">
            {renderContent()}
        </div>
        
      </main>
    </div>
  );
};

export default App;