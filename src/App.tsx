import { useState, useEffect } from 'react';
import SurveyForm from './components/SurveyForm';
import AdminPanel from './components/AdminPanel';

type View = 'survey' | 'admin';

function App() {
  const [view, setView] = useState<View>('survey');
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Пароль для доступа к результатам (можно изменить)
  const ADMIN_PASSWORD = 'melfon2026';

  const handleAdminAccess = () => {
    if (passwordInput === ADMIN_PASSWORD) {
      setAdminAuthenticated(true);
      setPasswordError('');
    } else {
      setPasswordError('Неверный пароль');
    }
  };

  const handleBackToSurvey = () => {
    setView('survey');
    setAdminAuthenticated(false);
    setPasswordInput('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Навигация */}
      <nav className="bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2 sm:py-3 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <img 
              src="https://melfon.ru/images/melfon.svg" 
              alt="Мелфон" 
              className="h-6 sm:h-8 w-auto"
            />
          </div>
          <div className="flex gap-1 sm:gap-2">
            <button
              onClick={() => { setView('survey'); setAdminAuthenticated(false); setPasswordInput(''); }}
              className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                view === 'survey'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Анкета
            </button>
            <button
              onClick={() => setView('admin')}
              className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                view === 'admin'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Результаты
            </button>
          </div>
        </div>
      </nav>

      {/* Контент */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {view === 'survey' && <SurveyForm />}
        
        {view === 'admin' && !adminAuthenticated && (
          <div className="max-w-md mx-auto mt-20">
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="text-center mb-6">
                <img 
                  src="https://melfon.ru/images/melfon.svg" 
                  alt="Мелфон" 
                  className="h-14 w-auto mx-auto mb-4"
                />
                <h2 className="text-2xl font-bold text-gray-800">Доступ к результатам</h2>
                <p className="text-gray-500 mt-2">Введите пароль для просмотра собранных ответов</p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <input
                    type="password"
                    value={passwordInput}
                    onChange={(e) => { setPasswordInput(e.target.value); setPasswordError(''); }}
                    onKeyDown={(e) => e.key === 'Enter' && handleAdminAccess()}
                    placeholder="Пароль"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  />
                  {passwordError && (
                    <p className="text-red-500 text-sm mt-2">{passwordError}</p>
                  )}
                </div>
                <button
                  onClick={handleAdminAccess}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-semibold rounded-xl hover:shadow-lg transition-all transform hover:scale-[1.02]"
                >
                  Войти
                </button>
                <button
                  onClick={handleBackToSurvey}
                  className="w-full py-3 text-gray-600 font-medium rounded-xl hover:bg-gray-100 transition-all"
                >
                  ← Вернуться к анкете
                </button>
              </div>
              
              <p className="text-xs text-gray-400 text-center mt-6">
                Пароль по умолчанию: melfon2026
              </p>
            </div>
          </div>
        )}

        {view === 'admin' && adminAuthenticated && (
          <AdminPanel onBack={handleBackToSurvey} />
        )}
      </main>
    </div>
  );
}

export default App;
