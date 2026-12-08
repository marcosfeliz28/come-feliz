/// <reference types="jest" />
/* L3-12: the CSV of the workout sets and the file names of the saved progress photos. */
import { measurementsToCsv, progressPhotoFileName, setsToCsv, weightsToCsv } from '../dataExport';

describe('L3-12: more exports', () => {
  it('sets: name of the exercise, empty cells for what a set lacks, and «per side» where it applies', () => {
    const csv = setsToCsv(
      [
        { date: '2026-12-01', exercise: 'lunge', setNo: 1, kg: 8.25, reps: 10, seconds: null },
        { date: '2026-12-01', exercise: 'plank', setNo: 2, kg: null, reps: null, seconds: 45 },
      ],
      ['Fecha', 'Ejercicio', 'Serie', 'Peso (kg)', 'Repeticiones', 'Segundos', 'Por lado'],
      (id) => (id === 'lunge' ? 'Zancada' : '=Plancha'),
      (id) => (id === 'lunge' ? 'por lado' : ''),
    );
    expect(csv.split('\n')).toEqual([
      'Fecha,Ejercicio,Serie,Peso (kg),Repeticiones,Segundos,Por lado',
      '2026-12-01,Zancada,1,8.3,10,,por lado',
      // A name that a spreadsheet would run as a formula is written as text.
      "2026-12-01,'=Plancha,2,,,45,",
    ]);
  });

  it('weight is sorted by date; measurements keep their order', () => {
    expect(weightsToCsv([{ date: '2026-12-02', kg: 80 }, { date: '2026-12-01', kg: 81 }], ['d', 'kg', 'lb']).split('\n').slice(1)).toEqual(['2026-12-01,81,178.6', '2026-12-02,80,176.4']);
    expect(measurementsToCsv([{ date: '2026-12-01', kind: 'hip', cm: 100 }], ['d', 'm', 'cm', 'in'], () => 'Cadera')).toBe('d,m,cm,in\n2026-12-01,Cadera,100,39.4');
  });

  it('photo files carry the date first and stay unique', () => {
    expect(progressPhotoFileName({ date: '2026-12-01', id: 7 })).toBe('comefeliz-progreso-2026-12-01-7');
  });
});
