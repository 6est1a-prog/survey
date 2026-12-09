import { useState } from 'react';

interface SurveyData {
  [key: string]: number | string;
}

const scaleQuestions = [
  { id: 'q1', block: 1, text: 'Насколько вы удовлетворены результатами своей работы в 2026 году?' },
  { id: 'q2', block: 1, text: 'Насколько вы выросли профессионально за прошедший год?' },
  { id: 'q3', block: 1, text: 'Насколько полно вы реализуете свой профессиональный потенциал в компании?' },
  { id: 'q4', block: 2, text: 'Насколько вы гордитесь тем, что работаете в «Мелфоне»?' },
  { id: 'q5', block: 2, text: 'Насколько вы понимаете цели и направление развития компании?' },
  { id: 'q6', block: 2, text: 'Насколько вы уверены в будущем компании?' },
  { id: 'q7', block: 3, text: 'Насколько эффективно организованы рабочие процессы?' },
  { id: 'q8', block: 3, text: 'Насколько вам хватает ресурсов и инструментов для качественной работы?' },
  { id: 'q9', block: 3, text: 'Насколько эффективно взаимодействуют подразделения компании?' },
  { id: 'q10', block: 4, text: 'Насколько вы чувствуете, что ваш вклад в работу компании ценят?' },
  { id: 'q11', block: 4, text: 'Насколько свободно вы можете высказывать свое мнение и предлагать идеи?' },
  { id: 'q12', block: 4, text: 'Насколько вы удовлетворены обратной связью от своего руководителя?' },
];

const textQuestions = [
  { id: 'q13', block: 5, text: 'Каким своим профессиональным достижением в этом году вы особенно гордитесь?' },
  { id: 'q14', block: 5, text: 'Какое событие или изменение в компании в 2026 году вы считаете наиболее значимым?' },
  { id: 'q15', block: 5, text: 'Что вам больше всего нравится в работе в «Мелфоне»?' },
  { id: 'q16', block: 5, text: 'Что мешает вам работать эффективнее и получать больше удовлетворения от работы?' },
  { id: 'q17', block: 5, text: 'Что в компании необходимо изменить в первую очередь?' },
  { id: 'q18', block: 5, text: 'Какие ваши знания, навыки и способности компания пока недостаточно использует?' },
  { id: 'q19', block: 5, text: 'Если бы вы на один день стали генеральным директором «Мелфона», какое решение вы бы приняли?' },
  { id: 'q20', block: 5, text: 'Чего бы вы пожелали нашей компании и коллегам в 2027 году?' },
  { id: 'q21', block: 5, text: 'Что, по вашему мнению, руководство компании не замечает?' },
  { id: 'q22', block: 5, text: 'Какое изменение в организации работы дало бы наибольшую пользу пациенту?' },
  { id: 'q23', block: 5, text: 'Порекомендовали бы вы «Мелфон» как место работы своим знакомым?' },
  { id: 'q24', block: 5, text: 'Порекомендовали бы вы услуги «Мелфона» своим близким?' },
];

const blockTitles: Record<number, string> = {
  1: 'Мои личные итоги года',
  2: 'Компания глазами сотрудника',
  3: 'Организация работы',
  4: 'Руководство и корпоративная культура',
  5: 'Рефлексия и предложения',
};

const blockIcons: Record<number, string> = {
  1: '🎯',
  2: '🏢',
  3: '⚙️',
  4: '👥',
  5: '💡',
};

export default function SurveyForm() {
  const [answers, setAnswers] = useState<SurveyData>({});
  const [submitted, setSubmitted] = useState(false);
  const [currentBlock, setCurrentBlock] = useState(1);

  const handleScaleChange = (questionId: string, value: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleTextChange = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = () => {
    // Сохраняем ответ в localStorage
    const existingResponses = JSON.parse(localStorage.getItem('surveyResponses') || '[]');
    const newResponse = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      ...answers,
    };
    existingResponses.push(newResponse);
    localStorage.setItem('surveyResponses', JSON.stringify(existingResponses));
    setSubmitted(true);
  };

  const getProgress = () => {
    const totalQuestions = scaleQuestions.length + textQuestions.length;
    const answered = Object.keys(answers).filter(k => {
      const val = answers[k];
      return val !== undefined && val !== '';
    }).length;
    return Math.round((answered / totalQuestions) * 100);
  };

  const allAnswered = () => {
    const allScaleAnswered = scaleQuestions.every(q => answers[q.id] !== undefined);
    const allTextAnswered = textQuestions.every(q => answers[q.id] !== undefined && answers[q.id] !== '');
    return allScaleAnswered && allTextAnswered;
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="bg-white rounded-3xl shadow-xl p-12">
          <img 
            src="https://melfon.ru/images/melfon.svg" 
            alt="Мелфон" 
            className="h-12 w-auto mx-auto mb-6"
          />
          <div className="text-6xl mb-6">🎉</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Спасибо за ваши ответы!</h2>
          <p className="text-gray-600 text-lg mb-8">
            Ваши ответы сохранены анонимно и будут учтены при формировании стратегии развития компании.
          </p>
          <div className="bg-blue-50 rounded-xl p-6 mb-8">
            <p className="text-blue-800 font-medium">
              🔒 Ваш ответ полностью анонимен. Мы не собираем никаких персональных данных.
            </p>
          </div>
          <button
            onClick={() => { setSubmitted(false); setAnswers({}); setCurrentBlock(1); }}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-semibold rounded-xl hover:shadow-lg transition-all"
          >
            Заполнить ещё одну анкету
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Заголовок */}
      <div className="text-center mb-6 sm:mb-8">
        <img 
          src="https://melfon.ru/images/melfon.svg" 
          alt="Мелфон" 
          className="h-12 sm:h-16 w-auto mx-auto mb-4 sm:mb-6"
        />
        <h1 className="text-2xl sm:text-4xl font-bold bg-gradient-to-r from-blue-700 to-indigo-800 bg-clip-text text-transparent mb-2 sm:mb-3 px-2">
          «Мелфон». 2026 год глазами команды
        </h1>
        <p className="text-gray-600 text-base sm:text-lg px-4">Подводим итоги. Осмысливаем опыт. Вместе формируем будущее.</p>
      </div>

      {/* Прогресс */}
      <div className="bg-white rounded-2xl shadow-md p-3 sm:p-4 mb-4 sm:mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs sm:text-sm font-medium text-gray-600">Прогресс заполнения</span>
          <span className="text-xs sm:text-sm font-bold text-blue-600">{getProgress()}%</span>
        </div>
        <div className="w-full h-2.5 sm:h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-500"
            style={{ width: `${getProgress()}%` }}
          />
        </div>
      </div>

      {/* Навигация по блокам */}
      <div className="flex gap-1.5 sm:gap-2 mb-4 sm:mb-6 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
        {[1, 2, 3, 4, 5].map(block => (
          <button
            key={block}
            onClick={() => setCurrentBlock(block)}
            className={`flex items-center gap-1 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
              currentBlock === block
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-50 shadow-sm'
            }`}
          >
            <span className="text-sm sm:text-base">{blockIcons[block]}</span>
            <span>Блок {block}</span>
          </button>
        ))}
      </div>

      {/* Контент блока */}
      <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-6 md:p-8 mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3">
          <span className="text-2xl sm:text-3xl">{blockIcons[currentBlock]}</span>
          <span>Блок {currentBlock}. {blockTitles[currentBlock]}</span>
        </h2>

        {/* Шкальные вопросы */}
        {currentBlock <= 4 && (
          <div className="space-y-6 sm:space-y-8">
            {scaleQuestions
              .filter(q => q.block === currentBlock)
              .map((question, idx) => {
                const questionNum = scaleQuestions.indexOf(question) + 1;
                return (
                  <div key={question.id} className="border-b border-gray-100 pb-4 sm:pb-6 last:border-0">
                    <p className="text-gray-800 font-medium mb-3 sm:mb-4 text-sm sm:text-base">
                      <span className="text-blue-600 font-bold">{questionNum}.</span> {question.text}
                    </p>
                    {/* Мобильная версия */}
                    <div className="flex flex-col sm:hidden gap-2">
                      <div className="flex justify-between items-center px-2">
                        <span className="text-xs text-gray-400">Совсем нет</span>
                        <span className="text-xs text-gray-400">В полной мере</span>
                      </div>
                      <div className="flex gap-1.5 justify-center">
                        {[1, 2, 3, 4, 5].map(value => (
                          <button
                            key={value}
                            onClick={() => handleScaleChange(question.id, value)}
                            className={`w-11 h-11 rounded-lg font-bold text-base transition-all transform hover:scale-110 active:scale-95 ${
                              answers[question.id] === value
                                ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg scale-110'
                                : 'bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                            }`}
                          >
                            {value}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Десктоп версия */}
                    <div className="hidden sm:flex items-center gap-4">
                      <span className="text-xs text-gray-400 w-20 text-right">Совсем нет</span>
                      <div className="flex gap-2 flex-1 justify-center">
                        {[1, 2, 3, 4, 5].map(value => (
                          <button
                            key={value}
                            onClick={() => handleScaleChange(question.id, value)}
                            className={`w-12 h-12 rounded-xl font-bold text-lg transition-all transform hover:scale-110 ${
                              answers[question.id] === value
                                ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg scale-110'
                                : 'bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                            }`}
                          >
                            {value}
                          </button>
                        ))}
                      </div>
                      <span className="text-xs text-gray-400 w-24">В полной мере</span>
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {/* Текстовые вопросы */}
        {currentBlock === 5 && (
          <div className="space-y-4 sm:space-y-6">
            {textQuestions.map((question, idx) => {
              const questionNum = 13 + idx;
              return (
                <div key={question.id}>
                  <p className="text-gray-800 font-medium mb-2 text-sm sm:text-base">
                    <span className="text-blue-600 font-bold">{questionNum}.</span> {question.text}
                  </p>
                  <textarea
                    value={(answers[question.id] as string) || ''}
                    onChange={(e) => handleTextChange(question.id, e.target.value)}
                    placeholder="Ваш ответ..."
                    rows={3}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none placeholder:text-gray-300 text-sm sm:text-base"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Навигация и отправка */}
      <div className="flex justify-between items-center gap-2">
        <button
          onClick={() => setCurrentBlock(Math.max(1, currentBlock - 1))}
          disabled={currentBlock === 1}
          className="px-3 sm:px-6 py-2 sm:py-3 bg-white text-gray-600 text-sm sm:text-base font-medium rounded-xl shadow-sm hover:bg-gray-50 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        >
          ← Назад
        </button>

        {currentBlock < 5 ? (
          <button
            onClick={() => setCurrentBlock(currentBlock + 1)}
            className="px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white text-sm sm:text-base font-semibold rounded-xl hover:shadow-lg transition-all"
          >
            Далее →
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!allAnswered()}
            className="px-4 sm:px-8 py-2 sm:py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm sm:text-base font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ✓ Отправить
          </button>
        )}
      </div>

      {!allAnswered() && currentBlock === 5 && (
        <p className="text-center text-sm text-amber-600 mt-4">
          ⚠️ Пожалуйста, ответьте на все вопросы перед отправкой
        </p>
      )}

      {/* Анонимность */}
      <div className="mt-8 bg-white/60 backdrop-blur-sm rounded-xl p-4 text-center">
        <p className="text-sm text-gray-500">
          🔒 Все ответы полностью анонимны. Мы не собираем IP-адреса, имена или любые другие персональные данные.
        </p>
      </div>
    </div>
  );
}
