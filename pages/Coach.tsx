
import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, Trash2, Mic, Brain, Zap, Skull, Settings, Check, MoreHorizontal, User, Sparkles, MessageSquare, BookOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useUser } from '../context/UserContext';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';

// --- TYPES & CONFIGURATION ---

type CoachPersona = 'sage' | 'commander' | 'titan';
type ResponseStyle = 'concise' | 'detailed';

interface PersonaConfig {
  id: CoachPersona;
  name: string;
  role: string;
  color: string;
  borderColor: string;
  bgGradient: string;
  icon: React.ElementType;
  description: string;
  quote: string;
  welcome: string;
}

const PERSONAS: Record<CoachPersona, PersonaConfig> = {
  sage: {
    id: 'sage',
    name: 'Le Sage',
    role: 'Stratège Stoïque',
    color: 'text-emerald-400',
    borderColor: 'border-emerald-500',
    bgGradient: 'from-emerald-900 to-teal-900',
    icon: Brain,
    description: 'Analyse froide, philosophie stoïque et vision long terme.',
    quote: "Le calme est la plus grande des forces.",
    welcome: "L'esprit doit être clair avant que le corps n'agisse. Quelle est ta réflexion aujourd'hui ?"
  },
  commander: {
    id: 'commander',
    name: 'Commandant',
    role: 'Discipline & Action',
    color: 'text-gold-500',
    borderColor: 'border-gold-500',
    bgGradient: 'from-yellow-700 to-orange-800',
    icon: Zap,
    description: 'Directives claires, motivation militaire et efficacité.',
    quote: "L'action guérit la peur.",
    welcome: "Soldat, au rapport. Quel est l'objectif de la mission ?"
  },
  titan: {
    id: 'titan',
    name: 'Le Titan',
    role: 'Brutalité Pure',
    color: 'text-red-500',
    borderColor: 'border-red-500',
    bgGradient: 'from-red-900 to-black',
    icon: Skull,
    description: 'Zéro excuse. Pousse-toi au-delà de la douleur.',
    quote: "Souffrir, c'est grandir.",
    welcome: "La douleur est ton alliée. Es-tu prêt à souffrir pour gagner ?"
  }
};

const SUGGESTED_ACTIONS = [
  "Je manque de motivation...",
  "Planifie ma journée",
  "Analyse mes résultats",
  "Je veux abandonner"
];

// --- LOGIQUE DE RÉPONSE SIMULÉE ---
const generateAIResponse = (input: string, persona: CoachPersona, style: ResponseStyle): string => {
  const lowerInput = input.toLowerCase();
  
  // Base de données de réponses simplifiée
  const responses = {
    motivation: {
      sage: {
        concise: "La motivation est éphémère. Seule la discipline demeure.",
        detailed: "Ne cherche pas la motivation, elle est inconstante comme le vent. Construis plutôt une forteresse d'habitudes. Fais ce que tu dois faire, peu importe ce que tu ressens. C'est là que réside la vraie liberté."
      },
      commander: {
        concise: "La motivation ? C'est pour les amateurs. Exécute les ordres.",
        detailed: "Tu attends d'avoir envie ? L'ennemi n'attend pas. La motivation est un mythe pour les faibles. Lève-toi, fais le travail, et la fierté suivra. Exécution immédiate demandée."
      },
      titan: {
        concise: "Pleurniche moins. Soulève plus.",
        detailed: "Tu veux qu'on te tienne la main ? Personne ne viendra te sauver. Ta faiblesse me dégoûte. Transforme cette apathie en rage et détruis tes obstacles. MAINTENANT."
      }
    },
    plan: {
      sage: {
        concise: "Priorise l'essentiel. Élimine le superflu.",
        detailed: "Examine ta journée. Retire tout ce qui ne sert pas ton but ultime. Une vie occupée n'est pas une vie productive. Concentre-toi sur une seule tâche majeure et accomplis-la avec une attention totale."
      },
      commander: {
        concise: "0600 : Sport. 0800 : Deep Work. Pas de discussion.",
        detailed: "Voici le plan de bataille : Réveil tactique. Hydratation. 90 minutes de travail intense sur ta priorité n°1. Pause 10 min. Répéter. Si tu échoues à planifier, tu planifies d'échouer. Rompez."
      },
      titan: {
        concise: "Travaille jusqu'à ce que tes yeux saignent.",
        detailed: "Planifier ? Juste bosse. Quand les autres dorment, tu bosses. Quand les autres mangent, tu bosses. Ton plan est simple : détruire la concurrence par le volume d'effort pur."
      }
    },
    abandon: {
      sage: {
        concise: "L'obstacle est le chemin. Continue.",
        detailed: "L'envie d'abandonner est le signe que tu es proche d'une percée. Observe cette pensée, accepte-la, et laisse-la passer. La résilience est la vertu des rois."
      },
      commander: {
        concise: "L'abandon est une désertion. Interdit.",
        detailed: "Tu veux abandonner ? Regarde-toi. Es-tu blessé ? Non. Alors tu continues. La douleur est temporaire, la gloire de ne pas avoir lâché est éternelle. Relève-toi !"
      },
      titan: {
        concise: "Abandonne et meurs. Ou continue et vis.",
        detailed: "C'est ça ta limite ? C'est pathétique. C'est quand tu veux arrêter que le vrai entraînement commence. Aime la souffrance. Mange-la. N'ose même pas t'arrêter."
      }
    },
    default: {
      sage: {
        concise: "J'entends. Concentre-toi sur le moment présent.",
        detailed: "Ta requête est notée. Rappelle-toi que tout ce qui t'arrive est soit supportable, soit te brisera. Si c'est supportable, supporte-le. Si tu cherches une réponse, regarde d'abord en toi."
      },
      commander: {
        concise: "Reçu. En attente de tes résultats.",
        detailed: "Message reçu 5/5. Analyse en cours... Tes paramètres sont nominaux. Continue sur cette trajectoire et maintiens la cadence. Discipline égale liberté."
      },
      titan: {
        concise: "Moins de mots. Plus d'action.",
        detailed: "Je n'ai pas de temps pour les bavardages. Si ça ne te fait pas transpirer ou saigner, ça ne m'intéresse pas. Retourne au charbon."
      }
    }
  };

  let category: keyof typeof responses = 'default';
  if (lowerInput.includes('motiv') || lowerInput.includes('fatigu') || lowerInput.includes('dur')) category = 'motivation';
  if (lowerInput.includes('plan') || lowerInput.includes('organi') || lowerInput.includes('quand')) category = 'plan';
  if (lowerInput.includes('abandon') || lowerInput.includes('stop') || lowerInput.includes('arrê')) category = 'abandon';

  return responses[category][persona][style];
};

export const Coach: React.FC = () => {
  const { user } = useAuth();
  const { coachMessages, addCoachMessage } = useUser();
  
  // State
  const [currentPersona, setCurrentPersona] = useState<CoachPersona>('commander');
  const [responseStyle, setResponseStyle] = useState<ResponseStyle>('concise');
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [coachMessages, isTyping]);

  useEffect(() => {
    // Si aucun message, on pourrait afficher un message d'accueil fictif, 
    // mais ici on utilise l'état vide pour montrer l'UI d'accueil
    scrollToBottom();
  }, []);

  const clearChat = () => {
     addCoachMessage("SYSTEM: Historique réinitialisé.", 'coach');
     setIsSettingsOpen(false);
  };

  const handleSendMessage = (textOverride?: string) => {
    const textToSend = textOverride || inputText;
    if (!textToSend.trim()) return;

    // 1. User Message
    addCoachMessage(textToSend, 'user');
    setInputText('');
    setIsTyping(true);

    // 2. Simulate AI Delay & Response
    // Le délai dépend du style (plus long si détaillé pour "faire vrai")
    const delay = responseStyle === 'detailed' ? 1500 : 800;

    setTimeout(() => {
      const responseText = generateAIResponse(textToSend, currentPersona, responseStyle);
      addCoachMessage(responseText, 'coach');
      setIsTyping(false);
    }, delay);
  };

  const activeTheme = PERSONAS[currentPersona];

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] bg-dark-950 relative pb-24">
      
      {/* --- 1. HEADER --- */}
      <div className="flex items-center justify-between px-4 py-3 bg-dark-950/90 backdrop-blur border-b border-white/5 sticky top-0 z-20">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setIsSettingsOpen(true)}>
           <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${activeTheme.bgGradient} flex items-center justify-center border border-white/10 shadow-lg relative overflow-hidden`}>
              <activeTheme.icon size={20} className="text-white relative z-10" />
              <div className="absolute inset-0 bg-white/10 opacity-0 hover:opacity-100 transition-opacity"></div>
           </div>
           <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                 {activeTheme.name}
                 <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase border ${activeTheme.borderColor} ${activeTheme.color} bg-dark-900`}>
                   IA
                 </span>
              </h2>
              <p className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                 {responseStyle === 'concise' ? <Zap size={8}/> : <MessageSquare size={8}/>}
                 Mode {responseStyle === 'concise' ? 'Concis' : 'Détaillé'}
              </p>
           </div>
        </div>
        
        <button 
           onClick={() => setIsSettingsOpen(true)}
           className="p-2.5 bg-dark-800 rounded-full text-gray-400 hover:text-white transition-colors border border-white/5 active:scale-95"
        >
           <Settings size={20} />
        </button>
      </div>

      {/* --- 2. ZONE DE CHAT --- */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-6">
        
        {/* Empty State / Welcome */}
        {coachMessages.length === 0 && (
           <div className="h-full flex flex-col items-center justify-center pb-20 animate-fade-in">
              <div className={`w-20 h-20 rounded-full bg-gradient-to-br ${activeTheme.bgGradient} flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(0,0,0,0.5)] border-2 ${activeTheme.borderColor}`}>
                 <activeTheme.icon size={40} className="text-white" />
              </div>
              <p className="text-lg font-bold text-white mb-2 text-center px-6">"{activeTheme.welcome}"</p>
              <p className={`text-xs font-medium ${activeTheme.color} uppercase tracking-widest opacity-80`}>
                 {activeTheme.role}
              </p>
           </div>
        )}

        {coachMessages.map((msg, idx) => {
          const isUser = msg.sender === 'user';
          // Check if previous message was same sender to group visually
          const isSequence = idx > 0 && coachMessages[idx-1].sender === msg.sender;

          return (
            <div key={msg.id} className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} ${isSequence ? 'mt-1' : 'mt-4'} animate-slide-up`}>
               {!isUser && !isSequence && (
                 <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${activeTheme.bgGradient} flex items-center justify-center mr-2 border border-white/5 shrink-0 self-end mb-1`}>
                    <activeTheme.icon size={14} className="text-white" />
                 </div>
               )}
               
               <div className={`
                 max-w-[85%] px-4 py-3 text-sm leading-relaxed shadow-sm
                 ${isUser 
                   ? 'bg-dark-800 text-white rounded-2xl rounded-br-sm border border-white/5' 
                   : `bg-dark-900 text-gray-200 rounded-2xl rounded-bl-sm border border-white/5 ${activeTheme.borderColor} border-l-2`
                 }
               `}>
                 {msg.text}
               </div>
            </div>
          );
        })}

        {isTyping && (
           <div className="flex justify-start mt-4 animate-fade-in">
              <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${activeTheme.bgGradient} flex items-center justify-center mr-2 border border-white/5 shrink-0 self-end mb-1`}>
                  <activeTheme.icon size={14} className="text-white" />
              </div>
              <div className="bg-dark-900 px-4 py-4 rounded-2xl rounded-bl-sm border border-white/5 flex gap-1 items-center h-10">
                 <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></div>
                 <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-100"></div>
                 <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-200"></div>
              </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* --- 3. INPUT ZONE --- */}
      <div className="p-3 bg-dark-950 border-t border-white/5 z-20">
         {/* Quick Actions (Only if no text) */}
         {!inputText && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar mb-3 pb-1">
               {SUGGESTED_ACTIONS.map((action, i) => (
                  <button
                     key={i}
                     onClick={() => handleSendMessage(action)}
                     className="whitespace-nowrap px-3 py-1.5 rounded-full bg-dark-800 border border-dark-700 text-[10px] font-bold text-gray-400 hover:border-gold-500/50 hover:text-white transition-colors shrink-0"
                  >
                     {action}
                  </button>
               ))}
            </div>
         )}
         
         <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex gap-2 items-end">
            <div className="flex-1 relative">
              <input
                 type="text"
                 value={inputText}
                 onChange={(e) => setInputText(e.target.value)}
                 placeholder={`Parler au ${activeTheme.name}...`}
                 className="w-full bg-dark-800 text-white text-sm rounded-2xl px-5 py-3.5 border border-dark-700 focus:border-gold-500 focus:outline-none transition-colors pr-10"
              />
            </div>
            <button 
               type="submit"
               disabled={!inputText.trim()}
               className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-lg active:scale-95 shrink-0 ${inputText.trim() ? 'bg-gold-500 text-dark-950' : 'bg-dark-800 text-gray-600'}`}
            >
               <Send size={20} className={inputText.trim() ? 'mr-0.5 mt-0.5' : ''} />
            </button>
         </form>
      </div>

      {/* --- MODALE PARAMÈTRES COACH --- */}
      <Modal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        title="Configuration IA"
      >
         <div className="flex flex-col max-h-[70vh]">
            
            {/* Zone Scrollable */}
            <div className="overflow-y-auto pr-1 custom-scrollbar space-y-6 pb-4">
               
               {/* 1. Identité */}
               <div>
                  <h3 className="text-xs font-bold text-gray-500 uppercase mb-3 ml-1 flex items-center gap-2">
                     <User size={12}/> Identité du Coach
                  </h3>
                  <div className="grid grid-cols-1 gap-2">
                     {(Object.values(PERSONAS) as PersonaConfig[]).map((p) => {
                        const isActive = currentPersona === p.id;
                        return (
                           <button
                              key={p.id}
                              onClick={() => setCurrentPersona(p.id)}
                              className={`
                                 flex items-start gap-3 p-3 rounded-xl border-2 transition-all relative overflow-hidden group text-left
                                 ${isActive 
                                    ? `${p.borderColor} bg-dark-800` 
                                    : 'border-transparent bg-dark-900/50 hover:bg-dark-800'}
                              `}
                           >
                              {isActive && <div className={`absolute left-0 top-0 bottom-0 w-1 ${p.color.replace('text-', 'bg-')}`}></div>}
                              
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${isActive ? `bg-gradient-to-br ${p.bgGradient} text-white` : 'bg-dark-950 text-gray-500'}`}>
                                 <p.icon size={20} />
                              </div>
                              
                              <div className="flex-1">
                                 <div className="flex justify-between items-center mb-0.5">
                                    <span className={`font-bold text-sm ${isActive ? 'text-white' : 'text-gray-400'}`}>{p.name}</span>
                                    {isActive && <Check size={16} className={p.color} />}
                                 </div>
                                 <p className={`text-[10px] font-bold uppercase mb-1 ${p.color}`}>{p.role}</p>
                                 <p className="text-[11px] text-gray-500 leading-tight">{p.description}</p>
                              </div>
                           </button>
                        );
                     })}
                  </div>
               </div>

               {/* 2. Style de Réponse */}
               <div>
                  <h3 className="text-xs font-bold text-gray-500 uppercase mb-3 ml-1 flex items-center gap-2">
                     <MessageSquare size={12}/> Format de réponse
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                     <button 
                        onClick={() => setResponseStyle('concise')}
                        className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${responseStyle === 'concise' ? 'border-gold-500 bg-gold-500/10' : 'border-dark-800 bg-dark-900/50'}`}
                     >
                        <Zap size={20} className={responseStyle === 'concise' ? 'text-gold-500' : 'text-gray-600'} />
                        <span className={`text-xs font-bold ${responseStyle === 'concise' ? 'text-white' : 'text-gray-500'}`}>Direct & Concis</span>
                     </button>
                     <button 
                        onClick={() => setResponseStyle('detailed')}
                        className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${responseStyle === 'detailed' ? 'border-gold-500 bg-gold-500/10' : 'border-dark-800 bg-dark-900/50'}`}
                     >
                        <BookOpen size={20} className={responseStyle === 'detailed' ? 'text-gold-500' : 'text-gray-600'} />
                        <span className={`text-xs font-bold ${responseStyle === 'detailed' ? 'text-white' : 'text-gray-500'}`}>Détaillé & Explicatif</span>
                     </button>
                  </div>
               </div>
               
               {/* 3. Actions */}
               <div className="pt-2">
                 <button 
                    onClick={clearChat}
                    className="w-full flex items-center justify-center gap-2 p-3 rounded-lg border border-red-500/20 bg-red-500/5 text-red-500 font-bold text-xs uppercase hover:bg-red-500/10 transition-colors"
                 >
                    <Trash2 size={14} /> Effacer la conversation
                 </button>
               </div>
            </div>

            {/* Fixed Footer */}
            <div className="pt-4 mt-2 border-t border-white/5 shrink-0">
               <Button fullWidth onClick={() => setIsSettingsOpen(false)}>Valider les changements</Button>
            </div>
         </div>
      </Modal>

    </div>
  );
};
