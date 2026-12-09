import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';

interface SurveyResponse {
  id: number;
  timestamp: string;
  [key: string]: number | string;
}

interface Props {
  onBack: () => void;
}

const scaleQuestionLabels: Record<string, string> = {
  q1: 'Удовлетворённость результатами работы',
  q2: 'Профессиональный рост',
  q3: 'Реализация потенциала',
  q4: 'Гордость за компанию',
  q5: 'Понимание целей компании',
  q6: 'Уверенность в будущем компании',
  q7: 'Эффективность рабочих процессов',
  q8: 'Достаточность ресурсов',
  q9: 'Взаимодействие подразделений',
  q10: 'Оценка вклада сотрудника',
  q11: 'Свобода высказывать мнение',
  q12: 'Обратная связь от руководителя',
};

const textQuestionLabels: Record<string, string> = {
  q13: 'Профессиональное достижение',
  q14: 'Наиболее значимое событие',
  q15: 'Что нравится в работе',
  q16: 'Что мешает работать эффективнее',
  q17: 'Что необходимо изменить',
  q18: 'Неиспользуемые знания/навыки',
  q19: 'Решение в роли гендиректора',
  q20: 'Пожелания на 2027 год',
  q21: 'Что руководство не замечает',
  q22: 'Изменение для пользы пациенту',
  q23: 'Рекомендация как работодателя',
  q24: 'Рекомендация услуг',
};

export default function AdminPanel({ onBack }: Props) {
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'responses' | 'export'>('overview');
  const [selectedResponse, setSelectedResponse] = useState<SurveyResponse | null>(null);

  useEffect(() => {
    loadResponses();
  }, []);

  const loadResponses = () => {
    const stored = JSON.parse(localStorage.getItem('surveyResponses') || '[]');
    setResponses(stored);
  };

  const deleteAllResponses = () => {
    if (confirm('Вы уверены, что хотите удалить все ответы? Это действие нельзя отменить.')) {
      localStorage.removeItem('surveyResponses');
      setResponses([]);
      setSelectedResponse(null);
    }
  };

  const deleteSingleResponse = (id: number) => {
    if (confirm('Удалить этот ответ?')) {
      const updated = responses.filter(r => r.id !== id);
      localStorage.setItem('surveyResponses', JSON.stringify(updated));
      setResponses(updated);
      if (selectedResponse?.id === id) setSelectedResponse(null);
    }
  };

  const exportToExcel = () => {
    if (responses.length === 0) {
      alert('Нет данных для экспорта');
      return;
    }

    // Создаём данные для Excel
    const headers = [
      '№',
      'Дата и время',
      ...Object.keys(scaleQuestionLabels).map(k => scaleQuestionLabels[k]),
      ...Object.keys(textQuestionLabels).map(k => textQuestionLabels[k]),
    ];

    const rows = responses.map((response, idx) => {
      const row: (string | number)[] = [
        idx + 1,
        new Date(response.timestamp).toLocaleString('ru-RU'),
      ];

      // Шкальные вопросы
      Object.keys(scaleQuestionLabels).forEach(key => {
        row.push(response[key] as number || '');
      });

      // Текстовые вопросы
      Object.keys(textQuestionLabels).forEach(key => {
        row.push((response[key] as string) || '');
      });

      return row;
    });

    // Средние значения
    const avgRow: (string | number)[] = ['', 'СРЕДНЕЕ ЗНАЧЕНИЕ'];
    Object.keys(scaleQuestionLabels).forEach(key => {
      const values = responses.map(r => r[key] as number).filter(v => v !== undefined);
      const avg = values.length > 0 ? (values.reduce((a, b) => a + b, 0) / values.length) : 0;
      avgRow.push(Math.round(avg * 100) / 100);
    });
    Object.keys(textQuestionLabels).forEach(() => avgRow.push(''));

    const wsData = [headers, ...rows, [], avgRow];
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Устанавливаем ширину колонок
    ws['!cols'] = [
      { wch: 5 },  // №
      { wch: 20 }, // Дата
      ...Object.keys(scaleQuestionLabels).map(() => ({ wch: 25 })),
      ...Object.keys(textQuestionLabels).map(() => ({ wch: 40 })),
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Анкета Мелфон 2026');

    // Добавляем лист со статистикой
    const statsData = createStatisticsSheet();
    const ws2 = XLSX.utils.aoa_to_sheet(statsData);
    ws2['!cols'] = [{ wch: 35 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
    XLSX.utils.book_append_sheet(wb, ws2, 'Статистика');

    const fileName = `Мелфон_Анкета_2026_${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  const createStatisticsSheet = () => {
    const data: (string | number)[][] = [
      ['Статистика по шкальным вопросам'],
      [],
      ['Вопрос', 'Среднее', 'Мин', 'Макс', 'Кол-во ответов', 'Медиана', 'Ст. отклонение'],
    ];

    Object.keys(scaleQuestionLabels).forEach(key => {
      const values = responses.map(r => Number(r[key])).filter(v => !isNaN(v) && v > 0);
      if (values.length > 0) {
        const avg = values.reduce((a, b) => a + b, 0) / values.length;
        const min = Math.min(...values);
        const max = Math.max(...values);
        const sorted = [...values].sort((a, b) => a - b);
        const median = sorted.length % 2 === 0
          ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
          : sorted[Math.floor(sorted.length / 2)];
        const stdDev = Math.sqrt(values.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / values.length);

        data.push([
          scaleQuestionLabels[key],
          Math.round(avg * 100) / 100,
          min,
          max,
          values.length,
          median,
          Math.round(stdDev * 100) / 100,
        ]);
      }
    });

    // Распределение ответов
    data.push([]);
    data.push(['Распределение ответов по шкале (1-5)']);
    data.push([]);
    data.push(['Вопрос', '1', '2', '3', '4', '5']);

    Object.keys(scaleQuestionLabels).forEach(key => {
      const values = responses.map(r => Number(r[key])).filter(v => !isNaN(v) && v > 0);
      const distribution = [1, 2, 3, 4, 5].map(v => values.filter(x => x === v).length);
      data.push([scaleQuestionLabels[key], ...distribution]);
    });

    return data;
  };

  const getScaleAverage = (key: string) => {
    const values = responses.map(r => Number(r[key])).filter(v => !isNaN(v) && v > 0);
    if (values.length === 0) return 0;
    return values.reduce((a, b) => a + b, 0) / values.length;
  };

  const getScaleDistribution = (key: string) => {
    const values = responses.map(r => Number(r[key])).filter(v => !isNaN(v) && v > 0);
    return [1, 2, 3, 4, 5].map(v => values.filter(x => x === v).length);
  };

  const getColorForValue = (value: number) => {
    if (value >= 4.5) return 'text-green-600 bg-green-50';
    if (value >= 3.5) return 'text-blue-600 bg-blue-50';
    if (value >= 2.5) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Результаты анкетирования</h1>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">Всего ответов: <span className="font-bold text-blue-600">{responses.length}</span></p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportToExcel}
            className="px-3 sm:px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-xl hover:bg-green-700 transition-all flex items-center gap-2"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="hidden sm:inline">Экспорт в Excel</span>
            <span className="sm:hidden">Excel</span>
          </button>
          {responses.length > 0 && (
            <button
              onClick={deleteAllResponses}
              className="px-3 sm:px-4 py-2 bg-red-100 text-red-600 text-sm font-medium rounded-xl hover:bg-red-200 transition-all"
            >
              Очистить
            </button>
          )}
        </div>
      </div>

      {/* Табы */}
      <div className="flex gap-1.5 sm:gap-2 mb-4 sm:mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === 'overview' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          📊 Обзор
        </button>
        <button
          onClick={() => setActiveTab('responses')}
          className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === 'responses' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          📋 Все ответы
        </button>
        <button
          onClick={() => setActiveTab('export')}
          className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === 'export' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          📥 Экспорт
        </button>
      </div>

      {responses.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <div className="text-5xl mb-4">📭</div>
          <h3 className="text-xl font-bold text-gray-700 mb-2">Пока нет ответов</h3>
          <p className="text-gray-500">Как только сотрудники заполнят анкету, результаты появятся здесь.</p>
        </div>
      ) : (
        <>
          {/* Обзор */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Общие метрики */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6">
                  <p className="text-xs sm:text-sm text-gray-500 mb-1">Всего ответов</p>
                  <p className="text-2xl sm:text-3xl font-bold text-blue-600">{responses.length}</p>
                </div>
                <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6">
                  <p className="text-xs sm:text-sm text-gray-500 mb-1">Средний балл (все вопросы)</p>
                  <p className="text-2xl sm:text-3xl font-bold text-indigo-600">
                    {(Object.keys(scaleQuestionLabels).reduce((sum, key) => sum + getScaleAverage(key), 0) / Object.keys(scaleQuestionLabels).length).toFixed(2)}
                  </p>
                </div>
                <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6">
                  <p className="text-xs sm:text-sm text-gray-500 mb-1">Последний ответ</p>
                  <p className="text-base sm:text-lg font-bold text-gray-700">
                    {new Date(responses[responses.length - 1]?.timestamp || '').toLocaleDateString('ru-RU')}
                  </p>
                </div>
              </div>

              {/* Шкальные вопросы - средние значения */}
              <div className="bg-white rounded-2xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Средние оценки по вопросам</h3>
                <div className="space-y-3">
                  {Object.keys(scaleQuestionLabels).map(key => {
                    const avg = getScaleAverage(key);
                    const distribution = getScaleDistribution(key);
                    const total = distribution.reduce((a, b) => a + b, 0);
                    return (
                      <div key={key} className="border-b border-gray-50 pb-3 last:border-0">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm text-gray-700 font-medium">{scaleQuestionLabels[key]}</span>
                          <span className={`px-2 py-1 rounded-lg text-sm font-bold ${getColorForValue(avg)}`}>
                            {avg.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex gap-1 h-6">
                          {distribution.map((count, idx) => (
                            <div
                              key={idx}
                              className="flex-1 rounded-sm flex items-center justify-center text-xs font-medium"
                              style={{
                                backgroundColor: `rgba(59, 130, 246, ${0.1 + idx * 0.2})`,
                                opacity: total > 0 ? 0.3 + (count / total) * 0.7 : 0.1,
                              }}
                              title={`${idx + 1}: ${count} ответов`}
                            >
                              {count > 0 && count}
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-1 mt-1">
                          {[1, 2, 3, 4, 5].map(v => (
                            <span key={v} className="flex-1 text-center text-xs text-gray-400">{v}</span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Текстовые ответы - сводка */}
              <div className="bg-white rounded-2xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Текстовые ответы (последние)</h3>
                <div className="space-y-4">
                  {Object.keys(textQuestionLabels).map(key => (
                    <div key={key} className="border-b border-gray-50 pb-3 last:border-0">
                      <p className="text-sm font-medium text-gray-600 mb-2">{textQuestionLabels[key]}</p>
                      <div className="space-y-1">
                        {responses.slice(-3).map((response, idx) => (
                          response[key] && (
                            <p key={idx} className="text-sm text-gray-700 bg-gray-50 rounded-lg px-3 py-2 italic">
                              "{response[key] as string}"
                            </p>
                          )
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Все ответы */}
          {activeTab === 'responses' && (
            <div className="space-y-4">
              {selectedResponse ? (
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-800">
                      Ответ #{responses.indexOf(selectedResponse) + 1}
                    </h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => deleteSingleResponse(selectedResponse.id)}
                        className="px-3 py-1 bg-red-100 text-red-600 rounded-lg text-sm hover:bg-red-200"
                      >
                        Удалить
                      </button>
                      <button
                        onClick={() => setSelectedResponse(null)}
                        className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200"
                      >
                        ← Назад
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400 mb-4">
                    Дата: {new Date(selectedResponse.timestamp).toLocaleString('ru-RU')}
                  </p>

                  <div className="space-y-4">
                    <h4 className="font-bold text-gray-700">Шкальные оценки:</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {Object.keys(scaleQuestionLabels).map(key => (
                        <div key={key} className="flex justify-between items-center bg-gray-50 rounded-lg px-3 py-2">
                          <span className="text-sm text-gray-600">{scaleQuestionLabels[key]}</span>
                          <span className="font-bold text-blue-600">{selectedResponse[key] as number}/5</span>
                        </div>
                      ))}
                    </div>

                    <h4 className="font-bold text-gray-700 mt-6">Текстовые ответы:</h4>
                    <div className="space-y-3">
                      {Object.keys(textQuestionLabels).map(key => (
                        <div key={key} className="bg-gray-50 rounded-lg px-4 py-3">
                          <p className="text-xs font-medium text-gray-500 mb-1">{textQuestionLabels[key]}</p>
                          <p className="text-sm text-gray-800">{(selectedResponse[key] as string) || '—'}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-md overflow-x-auto">
                  <table className="w-full min-w-[500px]">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-gray-600">№</th>
                        <th className="px-3 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-gray-600">Дата</th>
                        <th className="px-3 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-gray-600">Средний балл</th>
                        <th className="px-3 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-gray-600">Действия</th>
                      </tr>
                    </thead>
                    <tbody>
                      {responses.map((response, idx) => {
                        const avg = Object.keys(scaleQuestionLabels).reduce((sum, key) => sum + (Number(response[key]) || 0), 0) / Object.keys(scaleQuestionLabels).length;
                        return (
                          <tr key={response.id} className="border-t border-gray-100 hover:bg-gray-50">
                            <td className="px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-600">{idx + 1}</td>
                            <td className="px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-600">
                              {new Date(response.timestamp).toLocaleString('ru-RU')}
                            </td>
                            <td className="px-3 sm:px-4 py-2 sm:py-3">
                              <span className={`px-2 py-1 rounded-lg text-xs sm:text-sm font-bold ${getColorForValue(avg)}`}>
                                {avg.toFixed(2)}
                              </span>
                            </td>
                            <td className="px-3 sm:px-4 py-2 sm:py-3">
                              <button
                                onClick={() => setSelectedResponse(response)}
                                className="px-2 sm:px-3 py-1 bg-blue-100 text-blue-600 rounded-lg text-xs sm:text-sm hover:bg-blue-200"
                              >
                                Подробнее
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Экспорт */}
          {activeTab === 'export' && (
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Экспорт данных</h3>
              <p className="text-gray-600 mb-6">
                Вы можете экспортировать все собранные ответы в формате Excel (.xlsx). 
                Файл будет содержать два листа:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-600 mb-6 ml-4">
                <li><strong>«Анкета Мелфон 2026»</strong> — все ответы сотрудников с средними значениями</li>
                <li><strong>«Статистика»</strong> — средние, мин/макс, медиана, ст. отклонение и распределение</li>
              </ul>
              
              <button
                onClick={exportToExcel}
                className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold text-lg rounded-xl hover:shadow-lg transition-all flex items-center gap-3"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Скачать Excel файл
              </button>

              <div className="mt-8 p-4 bg-amber-50 rounded-xl border border-amber-200">
                <p className="text-sm text-amber-800">
                  <strong>💡 Подсказка:</strong> Данные хранятся в браузере (localStorage). 
                  Если вы очистите данные браузера, ответы будут удалены. 
                  Рекомендуем регулярно экспортировать данные в Excel для сохранения.
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
