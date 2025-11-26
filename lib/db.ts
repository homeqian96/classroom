import { sql } from '@vercel/postgres';

export interface Course {
    id?: number;
    abbreviation: string;
    course_name_cn: string;
    course_name_en: string;
    credits: number;
}

export interface Classroom {
    id?: number;
    name: string;
    capacity: number;
    priority: number;
    building: string;
}

export interface Class {
    id?: number;
    class_number: string;
    student_count: number;
    favorite_classroom: string;
    description: string;
}

export interface Schedule {
    id?: number;
    filename: string;
    upload_date: string;
    course_name: string;
    class_number: string;
    student_count: number;
    date: string;
    time_slot: string;
    original_classroom: string;
    assigned_classroom?: string;
}

export class DatabaseService {
    // Courses
    static async getCourses(): Promise<Course[]> {
        const { rows } = await sql`SELECT * FROM courses ORDER BY abbreviation`;
        return rows as Course[];
    }

    static async createCourse(course: Course): Promise<Course> {
        const { rows } = await sql`
      INSERT INTO courses (abbreviation, course_name_cn, course_name_en, credits)
      VALUES (${course.abbreviation}, ${course.course_name_cn}, ${course.course_name_en}, ${course.credits})
      RETURNING *
    `;
        return rows[0] as Course;
    }

    static async updateCourse(id: number, course: Partial<Course>): Promise<Course> {
        const { rows } = await sql`
      UPDATE courses
      SET abbreviation = COALESCE(${course.abbreviation}, abbreviation),
          course_name_cn = COALESCE(${course.course_name_cn}, course_name_cn),
          course_name_en = COALESCE(${course.course_name_en}, course_name_en),
          credits = COALESCE(${course.credits}, credits)
      WHERE id = ${id}
      RETURNING *
    `;
        return rows[0] as Course;
    }

    static async deleteCourse(id: number): Promise<void> {
        await sql`DELETE FROM courses WHERE id = ${id}`;
    }

    // Classrooms
    static async getClassrooms(): Promise<Classroom[]> {
        const { rows } = await sql`SELECT * FROM classrooms ORDER BY priority, name`;
        return rows as Classroom[];
    }

    static async createClassroom(classroom: Classroom): Promise<Classroom> {
        const { rows } = await sql`
      INSERT INTO classrooms (name, capacity, priority, building)
      VALUES (${classroom.name}, ${classroom.capacity}, ${classroom.priority}, ${classroom.building})
      RETURNING *
    `;
        return rows[0] as Classroom;
    }

    static async updateClassroom(id: number, classroom: Partial<Classroom>): Promise<Classroom> {
        const { rows } = await sql`
      UPDATE classrooms
      SET name = COALESCE(${classroom.name}, name),
          capacity = COALESCE(${classroom.capacity}, capacity),
          priority = COALESCE(${classroom.priority}, priority),
          building = COALESCE(${classroom.building}, building)
      WHERE id = ${id}
      RETURNING *
    `;
        return rows[0] as Classroom;
    }

    static async deleteClassroom(id: number): Promise<void> {
        await sql`DELETE FROM classrooms WHERE id = ${id}`;
    }

    // Classes
    static async getClasses(): Promise<Class[]> {
        const { rows } = await sql`SELECT * FROM classes ORDER BY class_number`;
        return rows as Class[];
    }

    static async createClass(classData: Class): Promise<Class> {
        const { rows } = await sql`
      INSERT INTO classes (class_number, student_count, favorite_classroom, description)
      VALUES (${classData.class_number}, ${classData.student_count}, ${classData.favorite_classroom}, ${classData.description})
      RETURNING *
    `;
        return rows[0] as Class;
    }

    static async updateClass(id: number, classData: Partial<Class>): Promise<Class> {
        const { rows } = await sql`
      UPDATE classes
      SET class_number = COALESCE(${classData.class_number}, class_number),
          student_count = COALESCE(${classData.student_count}, student_count),
          favorite_classroom = COALESCE(${classData.favorite_classroom}, favorite_classroom),
          description = COALESCE(${classData.description}, description)
      WHERE id = ${id}
      RETURNING *
    `;
        return rows[0] as Class;
    }

    static async deleteClass(id: number): Promise<void> {
        await sql`DELETE FROM classes WHERE id = ${id}`;
    }

    // Schedules
    static async getSchedules(): Promise<Schedule[]> {
        const { rows } = await sql`SELECT * FROM schedules ORDER BY date, time_slot`;
        return rows as Schedule[];
    }

    static async createSchedule(schedule: Schedule): Promise<Schedule> {
        const { rows } = await sql`
      INSERT INTO schedules (filename, upload_date, course_name, class_number, student_count, date, time_slot, original_classroom, assigned_classroom)
      VALUES (${schedule.filename}, ${schedule.upload_date}, ${schedule.course_name}, ${schedule.class_number}, ${schedule.student_count}, ${schedule.date}, ${schedule.time_slot}, ${schedule.original_classroom}, ${schedule.assigned_classroom || null})
      RETURNING *
    `;
        return rows[0] as Schedule;
    }

    static async updateSchedule(id: number, schedule: Partial<Schedule>): Promise<Schedule> {
        const { rows } = await sql`
      UPDATE schedules
      SET assigned_classroom = COALESCE(${schedule.assigned_classroom}, assigned_classroom)
      WHERE id = ${id}
      RETURNING *
    `;
        return rows[0] as Schedule;
    }
}
