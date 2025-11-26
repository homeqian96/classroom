import * as XLSX from 'xlsx';
import { Schedule } from './db';

export interface ParsedScheduleData {
    filename: string;
    courses: Omit<Schedule, 'id'>[];
    errors: string[];
}

/**
 * 解析上传的 Excel 课程表文件
 */
export async function parseScheduleExcel(
    file: File | Buffer,
    filename: string
): Promise<ParsedScheduleData> {
    const errors: string[] = [];
    const courses: Omit<Schedule, 'id'>[] = [];

    try {
        // 读取 Excel 文件
        const buffer = file instanceof File ? await file.arrayBuffer() : file;
        const workbook = XLSX.read(buffer, { type: 'array' });

        // 读取第一个 sheet
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // 转换为 JSON
        const data: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (data.length < 2) {
            errors.push('文件内容为空或格式不正确');
            return { filename, courses, errors };
        }

        // 假设第一行是标题，从第二行开始解析数据
        const headers = data[0];

        // 查找列索引（灵活匹配列名）
        const getColumnIndex = (possibleNames: string[]): number => {
            return headers.findIndex((h: string) =>
                possibleNames.some(name =>
                    h && h.toString().toLowerCase().includes(name.toLowerCase())
                )
            );
        };

        const dateIdx = getColumnIndex(['日期', 'date', '时间']);
        const courseIdx = getColumnIndex(['课程', 'course', '课程名']);
        const classIdx = getColumnIndex(['班级', 'class', '班号']);
        const countIdx = getColumnIndex(['人数', 'count', 'student']);
        const timeIdx = getColumnIndex(['时段', 'time', '时间段', 'slot']);
        const roomIdx = getColumnIndex(['教室', 'room', 'classroom']);

        // 解析数据行
        for (let i = 1; i < data.length; i++) {
            const row = data[i];

            if (!row || row.length === 0) continue;

            try {
                const course: Omit<Schedule, 'id'> = {
                    filename,
                    upload_date: new Date().toISOString(),
                    date: parseDate(row[dateIdx]),
                    course_name: row[courseIdx]?.toString().trim() || '',
                    class_number: row[classIdx]?.toString().trim() || '',
                    student_count: parseInt(row[countIdx]) || 0,
                    time_slot: row[timeIdx]?.toString().trim() || '',
                    original_classroom: row[roomIdx]?.toString().trim() || ''
                };

                // 验证必填字段
                if (!course.date || !course.course_name || !course.class_number) {
                    errors.push(`第 ${i + 1} 行：缺少必填字段（日期/课程/班级）`);
                    continue;
                }

                if (course.student_count <= 0 || course.student_count > 1000) {
                    errors.push(`第 ${i + 1} 行：学生人数不合理`);
                    continue;
                }

                courses.push(course);
            } catch (err) {
                errors.push(`第 ${i + 1} 行：解析错误 - ${err}`);
            }
        }

        if (courses.length === 0 && errors.length === 0) {
            errors.push('未能解析出有效的课程数据');
        }

    } catch (err: any) {
        errors.push(`文件解析失败: ${err.message}`);
    }

    return { filename, courses, errors };
}

/**
 * 解析日期字符串
 */
function parseDate(value: any): string {
    if (!value) return '';

    // 如果是 Excel 日期数字
    if (typeof value === 'number') {
        const date = XLSX.SSF.parse_date_code(value);
        return `${date.y}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`;
    }

    // 如果是字符串，尝试解析
    const str = value.toString().trim();

    // 匹配 YYYY-MM-DD 或 YYYY/MM/DD
    const match = str.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (match) {
        const [, year, month, day] = match;
        return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }

    return str;
}

/**
 * 导出课程表为 Excel
 */
export function exportScheduleToExcel(
    schedules: Schedule[],
    filename: string = 'scheduled_courses.xlsx'
): Buffer {
    // 准备数据
    const data = schedules.map(s => ({
        '日期': s.date,
        '课程': s.course_name,
        '班级': s.class_number,
        '学生人数': s.student_count,
        '时间段': s.time_slot,
        '分配教室': s.assigned_classroom || '未分配',
        '原教室': s.original_classroom || ''
    }));

    // 创建工作簿
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '课程表');

    // 设置列宽
    worksheet['!cols'] = [
        { wch: 12 },  // 日期
        { wch: 25 },  // 课程
        { wch: 18 },  // 班级
        { wch: 10 },  // 学生人数
        { wch: 30 },  // 时间段
        { wch: 20 },  // 分配教室
        { wch: 20 }   // 原教室
    ];

    // 生成 buffer
    return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
}

/**
 * 按教室导出使用情况
 */
export function exportClassroomUsageToExcel(
    schedules: Schedule[],
    filename: string = 'classroom_usage.xlsx'
): Buffer {
    // 按教室分组
    const roomUsage = new Map<string, Schedule[]>();

    schedules.forEach(s => {
        if (s.assigned_classroom) {
            const existing = roomUsage.get(s.assigned_classroom) || [];
            existing.push(s);
            roomUsage.set(s.assigned_classroom, existing);
        }
    });

    // 创建工作簿
    const workbook = XLSX.utils.book_new();

    // 为每个教室创建一个 sheet
    roomUsage.forEach((courses, roomName) => {
        const data = courses.map(s => ({
            '日期': s.date,
            '时间段': s.time_slot,
            '课程': s.course_name,
            '班级': s.class_number,
            '学生人数': s.student_count
        }));

        const worksheet = XLSX.utils.json_to_sheet(data);
        worksheet['!cols'] = [
            { wch: 12 },
            { wch: 30 },
            { wch: 25 },
            { wch: 18 },
            { wch: 10 }
        ];

        // Sheet 名称长度限制为 31 字符
        const sheetName = roomName.length > 31 ? roomName.substring(0, 31) : roomName;
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    });

    return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
}
