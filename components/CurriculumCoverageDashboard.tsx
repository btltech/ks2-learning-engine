import './ClearPathAdmin.css';
import React, { useState, useMemo } from 'react';
import { BookOpen, ChevronDown, ChevronRight } from 'lucide-react';
import { nationalCurriculumObjectives } from '../data/nationalCurriculum';
import { getYearGroupForAge } from '../data/curriculumSequences';
import { YearGroup, NCObjective, UserProfile } from '../types';
import { COVERAGE_NOTE, STRAND_STATUS_LABELS, getStrandStatus, type StrandStatus } from '../utils/curriculumProgress';
import { getLearningAge } from '../utils/schoolYear';

interface CurriculumCoverageDashboardProps {
  /** Leave out to browse the curriculum without anyone's progress. */
  student?: UserProfile;
}

export const CurriculumCoverageDashboard: React.FC<CurriculumCoverageDashboardProps> = ({ student }) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('Maths');
  const [selectedYear, setSelectedYear] = useState<YearGroup>(student ? getYearGroupForAge(getLearningAge(student)) : YearGroup.Year5);
  const [expandedStrands, setExpandedStrands] = useState<Record<string, boolean>>({});

  // Filter objectives
  const filteredObjectives = useMemo(() => {
    return (nationalCurriculumObjectives as NCObjective[]).filter(obj => 
      obj.subject === selectedSubject && 
      obj.yearGroup === selectedYear
    );
  }, [selectedSubject, selectedYear]);

  // Group by strand
  const objectivesByStrand = useMemo(() => {
    const groups: Record<string, NCObjective[]> = {};
    filteredObjectives.forEach(obj => {
      if (!groups[obj.strand]) {
        groups[obj.strand] = [];
      }
      groups[obj.strand].push(obj);
    });
    return groups;
  }, [filteredObjectives]);

  const strands = Object.keys(objectivesByStrand);
  const statusOf = (strand: string): StrandStatus => getStrandStatus(student?.mastery, selectedSubject, strand, selectedYear);
  const count = (...statuses: StrandStatus[]) => strands.filter((strand) => statuses.includes(statusOf(strand))).length;

  const toggleStrand = (strand: string) => {
    setExpandedStrands(prev => ({
      ...prev,
      [strand]: !prev[strand]
    }));
  };

  return (
    <div className="clear-path-admin ca-curriculum bg-gray-50 min-h-screen p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-indigo-600" />
              National Curriculum Coverage
            </h1>
            <p className="text-gray-500 mt-1">
              {student ? <>{student.name}’s progress. {COVERAGE_NOTE}</> : 'The statutory objectives for each year. To see a child’s progress, open the parent or teacher dashboard.'}
            </p>
          </div>
          
          <div className="ca-curriculum-controls flex gap-3">
            <div className="relative">
              <select
                aria-label="Curriculum subject"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="appearance-none bg-white border border-gray-300 text-gray-700 py-2 px-4 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-indigo-500"
              >
                <option value="Maths">Maths</option>
                <option value="English">English</option>
                <option value="Science">Science</option>
                <option value="Art and Design">Art and Design</option>
                <option value="Computing">Computing</option>
                <option value="Design and Technology">Design and Technology</option>
                <option value="Geography">Geography</option>
                <option value="History">History</option>
                <option value="Languages">Languages</option>
                <option value="Music">Music</option>
                <option value="Physical Education">Physical Education</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>

            <div className="relative">
              <select
                aria-label="Curriculum year"
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value) as YearGroup)}
                className="appearance-none bg-white border border-gray-300 text-gray-700 py-2 px-4 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-indigo-500"
              >
                <option value={3}>Year 3</option>
                <option value={4}>Year 4</option>
                <option value={5}>Year 5</option>
                <option value={6}>Year 6</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>

        <div className="ca-stats grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            ['Objectives', String(filteredObjectives.length)],
            ...(student ? [
              ['Topics secure', `${count('secure')} of ${strands.length}`],
              ['Topics started', `${count('secure', 'in-progress')} of ${strands.length}`],
            ] : [['Topics', String(strands.length)]]),
          ].map(([label, value]) => (
            <div key={label} className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
              <p className="text-sm text-gray-500 font-medium">{label}</p>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
            </div>
          ))}
        </div>

        {/* Detailed Breakdown */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="ca-breakdown-header p-6 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Topics and objectives</h2>
          </div>

          <div className="divide-y divide-gray-200">
            {Object.keys(objectivesByStrand).length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No objectives found for this selection.
              </div>
            ) : (
              Object.entries(objectivesByStrand).map(([strand, objectives]: [string, NCObjective[]]) => {
                const isExpanded = expandedStrands[strand] || false;

                return (
                  <div key={strand} className="bg-white">
                    <button 
                      aria-expanded={isExpanded}
                      onClick={() => toggleStrand(strand)}
                      className="ca-strand w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        {isExpanded ? <ChevronDown className="w-5 h-5 text-gray-400" /> : <ChevronRight className="w-5 h-5 text-gray-400" />}
                        <div className="text-left">
                          <h3 className="font-medium text-gray-900">{strand}</h3>
                          <p className="text-sm text-gray-500">{objectives.length} objectives</p>
                        </div>
                      </div>
                      {student && <span className="text-sm font-medium text-gray-700">{STRAND_STATUS_LABELS[statusOf(strand)]}</span>}
                    </button>

                    {isExpanded && (
                      <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 space-y-3">
                        {objectives.map(obj => (
                          <div key={obj.code} className="p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
                            <span className="text-xs font-mono text-gray-400">{obj.code}</span>
                            <p className="text-gray-800 text-sm leading-relaxed">{obj.description}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
