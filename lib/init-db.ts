import { sql } from '@vercel/postgres';
import * as fs from 'fs';
import * as path from 'path';

/**
 * 创建数据库表结构
 */
export async function createTables() {
    console.log('Creating database tables...');

    // 创建课程表
    await sql`
    CREATE TABLE IF NOT EXISTS courses (
      id SERIAL PRIMARY KEY,
      abbreviation VARCHAR(20),
      course_name_cn VARCHAR(200),
      course_name_en VARCHAR(200),
      credits DECIMAL(3,1)
    )
  `;

    // 创建教室表
    await sql`
    CREATE TABLE IF NOT EXISTS classrooms (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) UNIQUE,
      capacity INTEGER,
      priority INTEGER,
      building VARCHAR(100)
    )
  `;

    // 创建班级表
    await sql`
    CREATE TABLE IF NOT EXISTS classes (
      id SERIAL PRIMARY KEY,
      class_number VARCHAR(50) UNIQUE,
      student_count INTEGER,
      favorite_classroom VARCHAR(100),
      description TEXT
    )
  `;

    // 创建排课记录表
    await sql`
    CREATE TABLE IF NOT EXISTS schedules (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255),
      upload_date TIMESTAMP,
      course_name VARCHAR(200),
      class_number VARCHAR(50),
      student_count INTEGER,
      date DATE,
      time_slot VARCHAR(100),
      original_classroom VARCHAR(100),
      assigned_classroom VARCHAR(100),
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

    // 创建排课结果表
    await sql`
    CREATE TABLE IF NOT EXISTS scheduled_results (
      id SERIAL PRIMARY KEY,
      schedule_id INTEGER REFERENCES schedules(id),
      classroom_id INTEGER REFERENCES classrooms(id),
      conflict_detected BOOLEAN DEFAULT FALSE,
      conflict_reason TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

    console.log('✓ Tables created successfully');
}

/**
 * 从 JSON 文件迁移数据
 */
export async function migrateFromJSON(dataDir: string) {
    console.log('Migrating data from JSON files...');

    try {
        // 迁移课程数据
        const coursesPath = path.join(dataDir, 'courses.json');
        if (fs.existsSync(coursesPath)) {
            const coursesData = JSON.parse(fs.readFileSync(coursesPath, 'utf-8'));
            console.log(`Migrating ${coursesData.length} courses...`);

            for (const course of coursesData) {
                // 跳过重复和无效数据
                if (!course.course_name_cn || course.abbreviation === 'nan') {
                    continue;
                }

                await sql`
          INSERT INTO courses (abbreviation, course_name_cn, course_name_en, credits)
          VALUES (
            ${course.abbreviation || ''},
            ${course.course_name_cn},
            ${course.course_name_en || ''},
            ${course.credits || 0}
          )
          ON CONFLICT DO NOTHING
        `;
            }
            console.log('✓ Courses migrated');
        }

        // 迁移教室数据
        const classroomsPath = path.join(dataDir, 'classrooms.json');
        if (fs.existsSync(classroomsPath)) {
            const classroomsData = JSON.parse(fs.readFileSync(classroomsPath, 'utf-8'));
            console.log(`Migrating ${classroomsData.length} classrooms...`);

            for (const room of classroomsData) {
                await sql`
          INSERT INTO classrooms (name, capacity, priority, building)
          VALUES (
            ${room.name},
            ${room.capacity},
            ${room.priority},
            ${room.building || ''}
          )
          ON CONFLICT (name) DO NOTHING
        `;
            }
            console.log('✓ Classrooms migrated');
        }

        // 迁移班级数据
        const classesPath = path.join(dataDir, 'classes.json');
        if (fs.existsSync(classesPath)) {
            const classesData = JSON.parse(fs.readFileSync(classesPath, 'utf-8'));
            console.log(`Migrating ${classesData.length} classes...`);

            for (const classData of classesData) {
                await sql`
          INSERT INTO classes (class_number, student_count, favorite_classroom, description)
          VALUES (
            ${classData.class_number},
            ${classData.student_count},
            ${classData.favorite_classroom || ''},
            ${classData.description || ''}
          )
          ON CONFLICT (class_number) DO NOTHING
        `;
            }
            console.log('✓ Classes migrated');
        }

        // 迁移排课记录
        const schedulesPath = path.join(dataDir, 'schedules.json');
        if (fs.existsSync(schedulesPath)) {
            const schedulesData = JSON.parse(fs.readFileSync(schedulesPath, 'utf-8'));
            console.log(`Migrating schedules from ${schedulesData.length} files...`);

            let totalCourses = 0;
            for (const fileData of schedulesData) {
                for (const course of fileData.courses) {
                    await sql`
            INSERT INTO schedules (
              filename, upload_date, course_name, class_number, 
              student_count, date, time_slot, original_classroom
            )
            VALUES (
              ${fileData.filename},
              ${fileData.upload_date},
              ${course.course_name},
              ${course.class_number},
              ${course.student_count},
              ${course.date},
              ${course.time_slot},
              ${course.original_classroom || ''}
            )
          `;
                    totalCourses++;
                }
            }
            console.log(`✓ ${totalCourses} schedule records migrated`);
        }

        console.log('✅ All data migrated successfully!');
    } catch (error) {
        console.error('❌ Migration error:', error);
        throw error;
    }
}

/**
 * 重置数据库（谨慎使用）
 */
export async function resetDatabase() {
    console.log('⚠️  Resetting database...');

    await sql`DROP TABLE IF EXISTS scheduled_results CASCADE`;
    await sql`DROP TABLE IF EXISTS schedules CASCADE`;
    await sql`DROP TABLE IF EXISTS classes CASCADE`;
    await sql`DROP TABLE IF EXISTS classrooms CASCADE`;
    await sql`DROP TABLE IF EXISTS courses CASCADE`;

    console.log('✓ Database reset complete');
}

// 如果直接运行此脚本
if (require.main === module) {
    const action = process.argv[2];

    if (action === 'create') {
        createTables()
            .then(() => console.log('Done!'))
            .catch(console.error);
    } else if (action === 'migrate') {
        const dataDir = process.argv[3] || '../data';
        createTables()
            .then(() => migrateFromJSON(dataDir))
            .then(() => console.log('Migration complete!'))
            .catch(console.error);
    } else if (action === 'reset') {
        resetDatabase()
            .then(() => createTables())
            .then(() => console.log('Reset complete!'))
            .catch(console.error);
    } else {
        console.log('Usage:');
        console.log('  npm run db:create  - Create tables');
        console.log('  npm run db:migrate [dataDir] - Migrate from JSON');
        console.log('  npm run db:reset   - Reset database');
    }
}
