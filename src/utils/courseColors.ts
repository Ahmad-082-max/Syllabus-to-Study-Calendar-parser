import { CourseColorKey } from '../types';

export function getCourseColorKey(courseCode: string): CourseColorKey {
  if (courseCode.startsWith('CS')) return 'primary';
  if (courseCode.startsWith('MATH')) return 'secondary';
  if (courseCode.startsWith('PHYS')) return 'tertiary';
  return 'neutral';
}

export function getCourseBadgeClasses(colorKey: CourseColorKey): string {
  switch (colorKey) {
    case 'primary':
      return 'bg-primary-container text-on-primary-container';
    case 'secondary':
      return 'bg-secondary-container text-on-secondary-container';
    case 'tertiary':
      return 'bg-tertiary-container text-on-tertiary-container';
    case 'neutral':
    default:
      return 'bg-surface-container-low text-on-surface-variant';
  }
}

export function getCourseTextClass(colorKey: CourseColorKey): string {
  switch (colorKey) {
    case 'primary':
      return 'text-primary';
    case 'secondary':
      return 'text-secondary';
    case 'tertiary':
      return 'text-tertiary';
    case 'neutral':
    default:
      return 'text-on-surface';
  }
}

export function getCourseBarClass(colorKey: CourseColorKey): string {
  switch (colorKey) {
    case 'primary':
      return 'bg-primary';
    case 'secondary':
      return 'bg-secondary';
    case 'tertiary':
      return 'bg-tertiary';
    case 'neutral':
    default:
      return 'bg-success';
  }
}

export function formatMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0) return '0m';
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}
