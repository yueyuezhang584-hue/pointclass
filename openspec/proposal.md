<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>智能排课系统 - 实施方案</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: "微软雅黑", sans-serif;
        }
        body {
            background-color: #f5f7fa;
            color: #333;
            line-height: 1.6;
        }
        .header {
            height: 60px;
            background-color: #fff;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0 20px;
            position: fixed;
            top: 0; left: 0; right: 0; z-index: 999;
        }
        .logo {
            font-size: 20px;
            font-weight: bold;
            color: #409eff;
            display: flex;
            align-items: center;
        }
        .logo i { margin-right: 8px; font-size: 24px; }
        .nav { display: flex; gap: 30px; }
        .nav a {
            text-decoration: none; color: #333; font-size: 14px;
            height: 60px; line-height: 60px; position: relative;
        }
        .nav a.active { color: #409eff; }
        .nav a.active::after {
            content: ""; position: absolute; bottom: 0; left: 0;
            width: 100%; height: 3px; background: #409eff;
        }
        .task-info {
            display: flex;
            align-items: center;
            gap: 20px;
        }
        .page-btn {
            padding: 8px 16px;
            border: none;
            border-radius: 4px;
            font-size: 14px;
            cursor: pointer;
        }
        .btn-back { background: #f5f7fa; color: #666; }
        .btn-save { background: #409eff; color: #fff; }

        .main {
            margin-top: 80px;
            padding: 20px;
            display: flex;
            gap: 20px;
        }
        /* 左侧导航 */
        .left-nav {
            width: 200px;
            background: #fff;
            border-radius: 8px;
            padding: 15px 0;
            box-shadow: 0 2px 8px rgba(0,0,0,0.05);
            height: calc(100vh - 120px);
            position: sticky;
            top: 80px;
        }
        .nav-group {
            margin-bottom: 5px;
        }
        .nav-group-title {
            padding: 8px 20px;
            font-size: 12px;
            color: #909399;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .nav-item {
            padding: 10px 20px;
            font-size: 14px;
            color: #666;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 10px;
            transition: all 0.2s;
        }
        .nav-item:hover {
            background: #f5f7fa;
            color: #409eff;
        }
        .nav-item.active {
            background: #e6f7ff;
            color: #409eff;
            border-left: 3px solid #409eff;
            padding-left: 17px;
        }
        .nav-item i { font-size: 14px; width: 16px; }

        .right-content {
            flex: 1;
            background: #fff;
            border-radius: 8px;
            padding: 25px 30px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }

        .section-title {
            font-size: 18px;
            font-weight: 600;
            color: #303133;
            margin-bottom: 20px;
            padding-bottom: 12px;
            border-bottom: 2px solid #409eff;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .section-title i { color: #409eff; }

        h3 {
            font-size: 16px;
            font-weight: 600;
            color: #606266;
            margin: 20px 0 12px 0;
            padding-left: 10px;
            border-left: 3px solid #409eff;
        }

        p {
            font-size: 14px;
            color: #606266;
            margin-bottom: 10px;
        }

        ul {
            margin: 10px 0 15px 25px;
            color: #606266;
            font-size: 14px;
        }
        li { margin-bottom: 6px; }

        .info-table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
            font-size: 14px;
        }
        .info-table th {
            text-align: left;
            padding: 12px 15px;
            color: #fff;
            background: #409eff;
        }
        .info-table th:first-child { border-radius: 6px 0 0 0; }
        .info-table th:last-child { border-radius: 0 6px 0 0; }
        .info-table td {
            padding: 12px 15px;
            border-bottom: 1px solid #ebeef5;
        }
        .info-table tr:nth-child(even) { background: #f5f7fa; }
        .info-table tr:hover { background: #ecf5ff; }

        .module-card {
            background: #fafafa;
            border: 1px solid #e5e6eb;
            border-radius: 8px;
            padding: 15px 20px;
            margin: 15px 0;
        }
        .module-header {
            font-size: 15px;
            font-weight: 600;
            color: #409eff;
            margin-bottom: 12px;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .module-header i { font-size: 16px; }

        .code-block {
            background: #f5f7fa;
            border: 1px solid #e5e6eb;
            border-radius: 6px;
            padding: 15px 20px;
            font-family: "Consolas", "Monaco", monospace;
            font-size: 13px;
            color: #606266;
            overflow-x: auto;
            margin: 15px 0;
            white-space: pre;
        }

        .phase-card {
            background: linear-gradient(135deg, #ecf5ff 0%, #f5f7fa 100%);
            border: 1px solid #b3d8fd;
            border-radius: 8px;
            padding: 12px 15px;
            margin: 10px 0;
        }
        .phase-title {
            font-size: 14px;
            font-weight: 600;
            color: #409eff;
            margin-bottom: 8px;
        }
        .phase-list {
            margin: 0;
            list-style: none;
        }
        .phase-list li {
            padding: 3px 0;
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 13px;
        }
        .phase-list li::before {
            content: "○";
            color: #409eff;
            font-size: 10px;
        }

        .tag {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 4px;
            font-size: 12px;
        }
        .tag-info { background: #ecf5ff; color: #409eff; }
        .tag-success { background: #f0f9ff; color: #67c23a; }
        .tag-warning { background: #fdf6ec; color: #faad14; }
        .tag-danger { background: #fef0f0; color: #f56c6c; }

        .criteria-list {
            list-style: none;
            margin: 15px 0;
        }
        .criteria-list li {
            padding: 8px 12px;
            background: #f5f7fa;
            border-radius: 6px;
            margin-bottom: 6px;
            font-size: 14px;
        }
        .criteria-list li::before {
            content: "✓";
            color: #67c23a;
            font-weight: bold;
            font-size: 12px;
            margin-right: 8px;
        }
    </style>
    <link rel="stylesheet" href="https://cdn.bootcdn.net/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>

<!-- 顶部 -->
<div class="header">
    <div class="logo"><i class="fas fa-calendar-alt"></i>智能排课系统</div>
    <div class="nav">
        <a href="#">首页</a>
        <a class="active">实施方案</a>
        <a>规则设置</a>
        <a>智能排课</a>
        <a>课表查看</a>
        <a>报表中心</a>
    </div>
    <div class="task-info">
        <div>当前任务：初一2026-2027学年上学期</div>
        <button class="page-btn btn-back"><i class="fas fa-chevron-left"></i>返回</button>
        <button class="page-btn btn-save"><i class="fas fa-save"></i>保存</button>
    </div>
</div>

<div class="main">
    <!-- 左侧菜单 -->
    <div class="left-nav">
        <div class="nav-group">
            <div class="nav-group-title">公共配置</div>
            <div class="nav-item" onclick="scrollToSection('class')">
                <i class="fas fa-chalkboard"></i>班级管理
            </div>
            <div class="nav-item" onclick="scrollToSection('teacher')">
                <i class="fas fa-user-tie"></i>教师管理
            </div>
            <div class="nav-item" onclick="scrollToSection('student')">
                <i class="fas fa-user-graduate"></i>学生管理
            </div>
            <div class="nav-item" onclick="scrollToSection('course')">
                <i class="fas fa-book-open"></i>课程管理
            </div>
            <div class="nav-item" onclick="scrollToSection('timetable')">
                <i class="fas fa-clock"></i>作息时间
            </div>
            <div class="nav-item" onclick="scrollToSection('task')">
                <i class="fas fa-tasks"></i>排课任务管理
            </div>
        </div>
        <div class="nav-group">
            <div class="nav-group-title">排课管理</div>
            <div class="nav-item" onclick="scrollToSection('my-schedule')">
                <i class="fas fa-calendar-alt"></i>我的课表
            </div>
            <div class="nav-item" onclick="scrollToSection('schedule-manage')">
                <i class="fas fa-calendar-check"></i>排课管理
            </div>
            <div class="nav-item" onclick="scrollToSection('venue')">
                <i class="fas fa-building"></i>场地管理
            </div>
        </div>
    </div>

    <!-- 右侧内容 -->
    <div class="right-content">
        <!-- 公共配置 -->
        <div id="class">
            <div class="section-title"><i class="fas fa-chalkboard"></i>班级管理 <span class="tag tag-info">/basic/class</span></div>
            <div class="module-card">
                <p><strong>功能：</strong>班级列表（名称、年级、班主任、人数）、新增/编辑（Drawer 表单）、删除</p>
                <table class="info-table">
                    <thead><tr><th>字段</th><th>类型</th><th>验证</th></tr></thead>
                    <tbody>
                        <tr><td>班级名称</td><td>文本</td><td>必填，最长30字符</td></tr>
                        <tr><td>年级</td><td>下拉选择</td><td>必填</td></tr>
                        <tr><td>班主任</td><td>下拉选择（教师列表）</td><td>必填</td></tr>
                        <tr><td>学生人数</td><td>数字</td><td>必填，正整数</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <div id="teacher">
            <div class="section-title"><i class="fas fa-user-tie"></i>教师管理 <span class="tag tag-info">/basic/teacher</span></div>
            <div class="module-card">
                <p><strong>功能：</strong>教师列表（工号、姓名、学科、联系电话）、新增/编辑（Drawer 表单）、删除</p>
                <table class="info-table">
                    <thead><tr><th>字段</th><th>类型</th><th>验证</th></tr></thead>
                    <tbody>
                        <tr><td>工号</td><td>文本</td><td>必填，唯一</td></tr>
                        <tr><td>姓名</td><td>文本</td><td>必填，最长20字符</td></tr>
                        <tr><td>学科</td><td>下拉选择（课程列表）</td><td>必填</td></tr>
                        <tr><td>联系电话</td><td>文本</td><td>选填，手机号格式</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <div id="student">
            <div class="section-title"><i class="fas fa-user-graduate"></i>学生管理 <span class="tag tag-info">/basic/student</span></div>
            <div class="module-card">
                <p><strong>功能：</strong>学生列表（学号、姓名、班级、性别）、新增/编辑（Drawer 表单）、删除</p>
                <table class="info-table">
                    <thead><tr><th>字段</th><th>类型</th><th>验证</th></tr></thead>
                    <tbody>
                        <tr><td>学号</td><td>文本</td><td>必填，唯一</td></tr>
                        <tr><td>姓名</td><td>文本</td><td>必填，最长20字符</td></tr>
                        <tr><td>班级</td><td>下拉选择（班级列表）</td><td>必填</td></tr>
                        <tr><td>性别</td><td>下拉选择</td><td>必填</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <div id="course">
            <div class="section-title"><i class="fas fa-book-open"></i>课程管理 <span class="tag tag-info">/basic/course</span></div>
            <div class="module-card">
                <p><strong>功能：</strong>课程列表（课程名称、学科、周课时数）、新增/编辑（Drawer 表单）、删除</p>
                <table class="info-table">
                    <thead><tr><th>字段</th><th>类型</th><th>验证</th></tr></thead>
                    <tbody>
                        <tr><td>课程名称</td><td>文本</td><td>必填，最长30字符</td></tr>
                        <tr><td>学科分类</td><td>下拉选择</td><td>必填</td></tr>
                        <tr><td>周课时数</td><td>数字</td><td>必填，1-20</td></tr>
                        <tr><td>任课教师</td><td>下拉选择（教师列表）</td><td>选填</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <div id="timetable">
            <div class="section-title"><i class="fas fa-clock"></i>作息时间 <span class="tag tag-info">/basic/timetable</span></div>
            <div class="module-card">
                <p><strong>功能：</strong>按星期设置每天的作息时间段，支持工作日/周末分别设置</p>
                <table class="info-table">
                    <thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead>
                    <tbody>
                        <tr><td>节次</td><td>文本</td><td>如"第一节"、"午休"</td></tr>
                        <tr><td>开始时间</td><td>时间选择</td><td>HH:mm 格式</td></tr>
                        <tr><td>结束时间</td><td>时间选择</td><td>HH:mm 格式</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <div id="task">
            <div class="section-title"><i class="fas fa-tasks"></i>排课任务管理 <span class="tag tag-info">/basic/scheduling-task</span></div>
            <div class="module-card">
                <p><strong>功能：</strong>排课任务列表（任务名称、学期、状态、创建时间）、创建排课任务</p>
                <p><strong>状态：</strong><span class="tag tag-info">待排课</span> <span class="tag tag-warning">排课中</span> <span class="tag tag-success">已完成</span> <span class="tag tag-danger">有冲突</span></p>
                <table class="info-table">
                    <thead><tr><th>字段</th><th>类型</th><th>验证</th></tr></thead>
                    <tbody>
                        <tr><td>任务名称</td><td>文本</td><td>必填</td></tr>
                        <tr><td>学期</td><td>日期范围</td><td>必填</td></tr>
                        <tr><td>排课班级</td><td>多选（班级列表）</td><td>必填</td></tr>
                        <tr><td>排课教师</td><td>多选（教师列表）</td><td>选填</td></tr>
                        <tr><td>开始日期</td><td>日期选择</td><td>必填</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- 排课管理 -->
        <div id="my-schedule">
            <div class="section-title"><i class="fas fa-calendar-alt"></i>我的课表 <span class="tag tag-info">/schedule/my-schedule</span></div>
            <div class="module-card">
                <p><strong>功能：</strong>顶部 Tab 切换（课程表视图/班级课表/教师课表）+ 左侧周选择 + 主内容区（课程卡片网格）</p>
            </div>
        </div>

        <div id="schedule-manage">
            <div class="section-title"><i class="fas fa-calendar-check"></i>排课管理 <span class="tag tag-info">/schedule/management</span></div>
            <div class="module-card">
                <p><strong>布局：</strong>顶部 Tab（班级维度/教师维度）+ 主内容区（冲突检测面板 + 互斥关系配置）</p>
                <p><strong>冲突检测：</strong>显示冲突数量统计，点击展开查看详情（教师/班级/场地时间冲突）</p>
                <p><strong>互斥关系：</strong>按维度显示互斥关系列表，支持新增、编辑、删除</p>
            </div>
        </div>

        <div id="venue">
            <div class="section-title"><i class="fas fa-building"></i>场地管理 <span class="tag tag-info">/venue/management</span></div>
            <div class="module-card">
                <p><strong>布局：</strong>顶部工具栏（搜索、新增）+ 场地列表表格 + 右侧抽屉（新增/编辑表单）</p>
                <table class="info-table">
                    <thead><tr><th>列名</th><th>说明</th></tr></thead>
                    <tbody>
                        <tr><td>场地名称</td><td>文本</td></tr>
                        <tr><td>场地类型</td><td>普通教室/实验室/体育场地/会议室</td></tr>
                        <tr><td>容纳人数</td><td>数字</td></tr>
                        <tr><td>状态</td><td><span class="tag tag-success">可用</span> <span class="tag tag-warning">维护中</span> <span class="tag tag-danger">不可用</span></td></tr>
                        <tr><td>操作</td><td>编辑、删除</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        </div>
</div>

<script>
function scrollToSection(id) {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    event.currentTarget.classList.add('active');
}
</script>

</body>
</html>