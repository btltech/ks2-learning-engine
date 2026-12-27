import React, { useState, useMemo } from 'react';
import { nationalCurriculumObjectives } from '../data/nationalCurriculum';
import { getYearGroupForAge } from '../data/curriculumSequences';
import { NCObjective, UserProfile } from '../types';
import { COVERAGE_NOTE, STRAND_STATUS_LABELS, getStrandStatus } from '../utils/curriculumProgress';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/solid';
import { getLearningAge } from '../utils/schoolYear';

interface CurriculumTrackingProps {
  user: UserProfile;
}

const CurriculumTracking: React.FC<CurriculumTrackingProps> = ({ user }) => {
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  const [expandedStrand, setExpandedStrand] = useState<string | null>(null);

  const userYearGroup = getYearGroupForAge(getLearningAge(user));

  const objectivesBySubject = useMemo(() => {
    const grouped: Record<string, Record<string, NCObjective[]>> = {};
    
    nationalCurriculumObjectives
      .filter(obj => obj.yearGroup === userYearGroup)
      .forEach(obj => {
        if (!grouped[obj.subject]) {
          grouped[obj.subject] = {};
        }
        if (!grouped[obj.subject][obj.strand]) {
          grouped[obj.subject][obj.strand] = [];
        }
        grouped[obj.subject][obj.strand].push(obj);
      });
      
    return grouped;
  }, [userYearGroup]);

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200">
      <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        📚 Curriculum Coverage (Year {userYearGroup})
      </h3>
      <p className="text-gray-600 mb-6">
        {COVERAGE_NOTE}
      </p>

      <div className="space-y-4">
        {Object.entries(objectivesBySubject).map(([subject, strands]) => (
          <div key={subject} className="border border-gray-200 rounded-lg overflow-hidden">
            <button
              aria-expanded={expandedSubject === subject}
              onClick={() => setExpandedSubject(expandedSubject === subject ? null : subject)}
              className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <span className="font-bold text-gray-700">{subject}</span>
              {expandedSubject === subject ? (
                <ChevronUpIcon className="w-5 h-5 text-gray-500" />
              ) : (
                <ChevronDownIcon className="w-5 h-5 text-gray-500" />
              )}
            </button>

            {expandedSubject === subject && (
              <div className="p-4 space-y-4 bg-white">
                {Object.entries(strands).map(([strand, objectives]) => {
                  const status = getStrandStatus(user.mastery, subject, strand, userYearGroup);

                  return (
                    <div key={strand} className="border border-gray-100 rounded-lg">
                      <button
                        aria-expanded={expandedStrand === strand}
                        onClick={() => setExpandedStrand(expandedStrand === strand ? null : strand)}
                        className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition-colors text-left"
                      >
                        <div>
                          <div className="font-semibold text-gray-700">{strand}</div>
                          <span className="cp-objective-status">{STRAND_STATUS_LABELS[status]}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          {expandedStrand === strand ? (
                            <ChevronUpIcon className="w-4 h-4 text-gray-400" />
                          ) : (
                            <ChevronDownIcon className="w-4 h-4 text-gray-400" />
                          )}
                        </div>
                      </button>

                      {expandedStrand === strand && (
                        <div className="p-3 space-y-2 bg-gray-50/50">
                          {objectives.map(obj => (
                            <div key={obj.code} className="p-3 rounded-lg border">
                              <div className="text-xs font-bold mb-0.5">{obj.code}</div>
                              <div className="text-sm">{obj.description}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CurriculumTracking;
