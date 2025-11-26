import { Classroom, Schedule, Class } from './db';

export interface ScheduleResult {
    scheduleId: number;
    assignedClassroom: string | null;
    conflicts: string[];
    reason?: string;
}

export interface ScheduleSummary {
    total: number;
    assigned: number;
    conflicts: number;
    utilizationRate: number;
}

export interface ScheduleOptions {
    preferFavoriteClassroom?: boolean;
    allowSharing?: boolean;
    optimizeUtilization?: boolean;
}

interface TimeSlotOccupancy {
    [key: string]: {  // key: "YYYY-MM-DD|时间段"
        [classroom: string]: Schedule;
    };
}

export class AutoScheduler {
    private classrooms: Classroom[];
    private classes: Class[];
    private occupancy: TimeSlotOccupancy = {};

    constructor(classrooms: Classroom[], classes: Class[]) {
        this.classrooms = classrooms.sort((a, b) => a.priority - b.priority);
        this.classes = classes;
    }

    /**
     * 执行自动排课
     */
    async schedule(
        schedules: Schedule[],
        options: ScheduleOptions = {}
    ): Promise<{ results: ScheduleResult[]; summary: ScheduleSummary }> {
        const {
            preferFavoriteClassroom = true,
            optimizeUtilization = true
        } = options;

        const results: ScheduleResult[] = [];
        this.occupancy = {};

        for (const schedule of schedules) {
            const result = await this.assignClassroom(
                schedule,
                preferFavoriteClassroom,
                optimizeUtilization
            );
            results.push(result);
        }

        const summary = this.calculateSummary(results);
        return { results, summary };
    }

    /**
     * 为单个课程分配教室
     */
    private async assignClassroom(
        schedule: Schedule,
        preferFavorite: boolean,
        optimize: boolean
    ): Promise<ScheduleResult> {
        const scheduleId = schedule.id!;
        const conflicts: string[] = [];

        // 特殊处理：线上课程
        if (schedule.course_name.includes('线上') || schedule.time_slot.includes('线上')) {
            return {
                scheduleId,
                assignedClassroom: '线上',
                conflicts: []
            };
        }

        // 特殊处理：TBC 时间待定
        if (schedule.time_slot === 'TBC' || schedule.time_slot.includes('TBC')) {
            return {
                scheduleId,
                assignedClassroom: null,
                conflicts: [],
                reason: '时间待定，暂不分配教室'
            };
        }

        // 特殊处理：郑州教学点
        if (schedule.class_number.includes('郑州')) {
            return {
                scheduleId,
                assignedClassroom: '郑州',
                conflicts: []
            };
        }

        const timeSlotKey = `${schedule.date}|${schedule.time_slot}`;

        // 1. 尝试首选教室
        if (preferFavorite) {
            const favoriteRoom = this.getFavoriteClassroom(schedule.class_number);
            if (favoriteRoom) {
                const conflict = this.checkConflict(timeSlotKey, favoriteRoom);
                if (!conflict && this.checkCapacity(favoriteRoom, schedule.student_count)) {
                    this.markOccupied(timeSlotKey, favoriteRoom, schedule);
                    return {
                        scheduleId,
                        assignedClassroom: favoriteRoom,
                        conflicts: []
                    };
                } else if (conflict) {
                    conflicts.push(`首选教室 ${favoriteRoom} 时间冲突`);
                }
            }
        }

        // 2. 按优先级和容量匹配合适教室
        const availableRooms = this.findAvailableRooms(
            timeSlotKey,
            schedule.student_count,
            optimize
        );

        if (availableRooms.length > 0) {
            const bestRoom = availableRooms[0];
            this.markOccupied(timeSlotKey, bestRoom.name, schedule);
            return {
                scheduleId,
                assignedClassroom: bestRoom.name,
                conflicts: []
            };
        }

        // 3. 无可用教室，标记为外借教室
        conflicts.push('无可用教室，需要外借');
        return {
            scheduleId,
            assignedClassroom: '外借教室',
            conflicts
        };
    }

    /**
     * 获取班级的首选教室
     */
    private getFavoriteClassroom(classNumber: string): string | null {
        const classInfo = this.classes.find(c => c.class_number === classNumber);
        return classInfo?.favorite_classroom || null;
    }

    /**
     * 检查教室在特定时间段是否有冲突
     */
    private checkConflict(timeSlotKey: string, classroomName: string): boolean {
        return !!(this.occupancy[timeSlotKey]?.[classroomName]);
    }

    /**
     * 检查教室容量是否足够
     */
    private checkCapacity(classroomName: string, studentCount: number): boolean {
        const classroom = this.classrooms.find(c => c.name === classroomName);
        if (!classroom) return false;
        return classroom.capacity >= studentCount;
    }

    /**
     * 查找可用教室
     */
    private findAvailableRooms(
        timeSlotKey: string,
        studentCount: number,
        optimize: boolean
    ): Classroom[] {
        const available = this.classrooms.filter(room => {
            // 排除特殊教室
            if (['线上', '郑州', '外借教室'].includes(room.name)) {
                return false;
            }

            // 检查容量
            if (room.capacity < studentCount) {
                return false;
            }

            // 检查时间冲突
            if (this.checkConflict(timeSlotKey, room.name)) {
                return false;
            }

            return true;
        });

        if (optimize) {
            // 优化：优先选择容量刚好够用的教室，避免浪费
            return available.sort((a, b) => {
                const aDiff = a.capacity - studentCount;
                const bDiff = b.capacity - studentCount;

                // 首先按容量接近程度排序
                if (aDiff !== bDiff) {
                    return aDiff - bDiff;
                }

                // 容量相同时按优先级排序
                return a.priority - b.priority;
            });
        }

        // 不优化时只按优先级排序
        return available.sort((a, b) => a.priority - b.priority);
    }

    /**
     * 标记教室为已占用
     */
    private markOccupied(timeSlotKey: string, classroomName: string, schedule: Schedule): void {
        if (!this.occupancy[timeSlotKey]) {
            this.occupancy[timeSlotKey] = {};
        }
        this.occupancy[timeSlotKey][classroomName] = schedule;
    }

    /**
     * 计算排课统计信息
     */
    private calculateSummary(results: ScheduleResult[]): ScheduleSummary {
        const total = results.length;
        const assigned = results.filter(r =>
            r.assignedClassroom && r.assignedClassroom !== '外借教室'
        ).length;
        const conflicts = results.filter(r => r.conflicts.length > 0).length;

        // 计算教室利用率
        const usedSlots = Object.values(this.occupancy).reduce((sum, slots) => {
            return sum + Object.keys(slots).length;
        }, 0);
        const totalSlots = Object.keys(this.occupancy).length * this.classrooms.length;
        const utilizationRate = totalSlots > 0 ? usedSlots / totalSlots : 0;

        return {
            total,
            assigned,
            conflicts,
            utilizationRate: Math.round(utilizationRate * 100) / 100
        };
    }
}
