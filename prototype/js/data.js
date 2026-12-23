/* ============================================================
 * 云枢智学 · 交互原型 - 演示数据
 * 说明：所有数据均为前端演示数据，不涉及真实服务端。
 * ============================================================ */
(function () {
  window.YS = window.YS || {};
  const bili = (kw) => 'https://search.bilibili.com/all?keyword=' + encodeURIComponent(kw);

  const rawCourses = [
    // AI 全栈开发
    ['c1', 'Python 零基础入门：变量、循环与函数', '黑马程序员', '3:42:10', '从零开始认识 Python，掌握变量、条件、循环与函数等编程基础。'],
    ['c2', 'Python 数据结构与面向对象精讲', '尚硅谷', '2:58:36', '系统讲解列表、字典、集合、元组以及类与对象的核心用法。'],
    ['c3', 'Python 项目实战：命令行学生管理系统', '编程导航', '1:46:22', '通过一个完整的小项目，把 Python 基础语法串起来用起来。'],
    ['c4', 'FastAPI 从入门到实战：RESTful 接口开发', '哈工大计算学部', '4:12:08', '学习 FastAPI 路由、参数校验、依赖注入与接口文档生成。'],
    ['c5', 'Vue3 + TypeScript 前端工程化入门', '黑马程序员', '5:20:45', '掌握 Vue3 组合式 API、组件通信与前端工程化基础。'],
    ['c6', '前后端分离项目实战：任务管理系统', '编程导航', '3:05:18', '使用 FastAPI + Vue3 完成前后端分离的任务管理系统。'],
    ['c7', 'Prompt 工程与大模型 API 调用指南', '吴恩达深度学习', '2:15:40', '理解 Prompt 设计原则，学会调用大模型 API 完成实际任务。'],
    ['c8', 'RAG 知识库问答系统实战', 'LangChain 中文社区', '3:48:12', '从文档切分、向量检索到生成回答，搭建一个可用的 RAG 问答系统。'],
    ['c9', 'AI 全栈项目：智能学习助手（FastAPI + Vue3 + LLM）', '编程导航', '4:36:50', '综合运用前后端与大模型能力，完成一个 AI 全栈项目。'],
    // Agent 开发
    ['c10', '大模型基础：Transformer 与 LLM 能力边界', '李宏毅', '4:05:20', '了解大模型的基本原理、能力边界与常见应用形态。'],
    ['c11', 'Prompt 设计模式与结构化输出', '宝玉', '2:40:15', '掌握常用 Prompt 设计模式，让模型稳定输出结构化结果。'],
    ['c12', 'Function Calling 与工具调用入门', 'LangChain 中文社区', '1:58:30', '学习如何让大模型调用外部工具，完成超出纯文本的能力。'],
    ['c13', '向量数据库与 RAG 系统搭建', '尚硅谷', '3:22:10', '向量数据库选型、索引构建与检索增强生成系统实战。'],
    ['c14', 'Agent 框架实战：ReAct 与规划执行', 'LangChain 中文社区', '4:18:44', '深入理解 ReAct、规划与执行等 Agent 核心范式。'],
    ['c15', '多智能体协作项目：智能客服团队', '编程导航', '3:55:06', '通过多智能体协作案例，掌握角色分工与通信机制。'],
    // Java 开发
    ['c16', 'Java 零基础入门：语法、流程控制与数组', '黑马程序员', '6:10:30', '从环境搭建开始，系统学习 Java 基础语法与流程控制。'],
    ['c17', 'Java 面向对象与集合框架精讲', '尚硅谷', '5:44:18', '深入类与对象、继承多态、集合框架等 Java 核心知识。'],
    ['c18', 'Java 并发编程基础', '黑马程序员', '4:28:55', '理解线程、锁与并发工具类，掌握并发编程基础。'],
    ['c19', 'MySQL 数据库设计与 SQL 优化', '尚硅谷', '5:02:40', '学习表设计、索引原理与常见 SQL 优化手段。'],
    ['c20', 'Redis 核心原理与缓存实战', '黑马程序员', '3:36:12', '掌握 Redis 常用数据结构、缓存设计与典型问题处理。'],
    ['c21', 'Spring Boot 企业级项目实战', '尚硅谷', '8:15:26', '使用 Spring Boot + MySQL + Redis 完成企业级后端项目。']
  ];

  const courses = rawCourses.map(([id, title, up, duration, desc], i) => ({
    id, title, up, duration, desc,
    url: bili(title),
    hue: i % 6,
    status: 'online',
    createdAt: '2026-11-' + String(2 + (i % 20)).padStart(2, '0')
  }));

  /* ---------------- 方向 / 学科 + 学习路线 ---------------- */
  const directions = [
    {
      id: 'ai-fullstack', name: 'AI 全栈开发', icon: 'sparkles',
      tagline: '从 Python 基础到全栈项目与大模型应用，打通 AI 应用开发全链路。',
      desc: '面向零基础到进阶学习者，覆盖 Python 编程基础、Web 前后端开发与大模型应用实战，最终完成一个可展示的 AI 全栈项目。',
      tags: ['Python', 'FastAPI', 'Vue3', '大模型应用'],
      difficulty: '零基础 → 进阶', status: 'online', sort: 1,
      stages: [
        {
          id: 'ai-s1', name: '阶段一 · Python 编程基础',
          desc: '掌握 Python 语法、数据结构与面向对象编程，打牢编码基本功。',
          interviewCount: 4, courseIds: ['c1', 'c2', 'c3']
        },
        {
          id: 'ai-s2', name: '阶段二 · Web 前后端基础',
          desc: '学习 FastAPI 后端接口开发与 Vue3 前端基础，完成前后端联调。',
          interviewCount: 4, courseIds: ['c4', 'c5', 'c6']
        },
        {
          id: 'ai-s3', name: '阶段三 · 大模型应用实战',
          desc: '掌握 Prompt 工程、RAG 与 AI 应用开发，完成一个 AI 全栈项目。',
          interviewCount: 4, courseIds: ['c7', 'c8', 'c9']
        }
      ]
    },
    {
      id: 'agent', name: 'Agent 开发', icon: 'robot',
      tagline: '聚焦大模型 Agent 的核心原理与工程实践，掌握工具调用、记忆与多智能体协作。',
      desc: '适合具备一定编程基础的学习者，从大模型与 Prompt 基础出发，深入 RAG、工具调用与多智能体协作，完成 Agent 项目实战。',
      tags: ['LLM', 'Prompt', 'RAG', 'Multi-Agent'],
      difficulty: '有编程基础', status: 'online', sort: 2,
      stages: [
        {
          id: 'ag-s1', name: '阶段一 · 大模型与 Prompt 基础',
          desc: '理解大模型能力边界，掌握 Prompt 设计与结构化输出。',
          interviewCount: 3, courseIds: ['c10', 'c11', 'c12']
        },
        {
          id: 'ag-s2', name: '阶段二 · RAG 与 Agent 实战',
          desc: '从知识库检索增强到工具调用与多智能体协作，完成 Agent 项目。',
          interviewCount: 3, courseIds: ['c13', 'c14', 'c15']
        }
      ]
    },
    {
      id: 'java', name: 'Java 开发', icon: 'coffee',
      tagline: '系统学习 Java 核心语法、并发与主流框架，胜任企业级后端开发岗位。',
      desc: '从 Java 语言基础到数据库、Redis 与 Spring Boot 框架，循序渐进攻克企业级后端开发所需的核心技能。',
      tags: ['Java', 'Spring Boot', 'MySQL', 'Redis'],
      difficulty: '零基础 → 就业', status: 'online', sort: 3,
      stages: [
        {
          id: 'jv-s1', name: '阶段一 · Java 语言基础',
          desc: '掌握 Java 语法、集合框架与面向对象设计思想。',
          interviewCount: 3, courseIds: ['c16', 'c17', 'c18']
        },
        {
          id: 'jv-s2', name: '阶段二 · 数据库与 Spring Boot',
          desc: '学习 MySQL、Redis 与 Spring Boot 开发，搭建企业级后端服务。',
          interviewCount: 3, courseIds: ['c19', 'c20', 'c21']
        }
      ]
    }
  ];

  /* ---------------- 刷题题库 ---------------- */
  const questions = [
    // ===== AI 全栈 · 阶段一 =====
    {
      id: 'q1', directionId: 'ai-fullstack', stageId: 'ai-s1', type: 'judge',
      stem: '在 Python 中，列表（list）是可变数据类型，而元组（tuple）是不可变数据类型。',
      options: ['正确', '错误'], answer: 0,
      analysis: '列表创建后可以增删改元素；元组一旦创建就不能修改其中的元素，因此是不可变类型。',
      difficulty: 'easy', knowledge: '基础数据类型', status: 'active'
    },
    {
      id: 'q2', directionId: 'ai-fullstack', stageId: 'ai-s1', type: 'single',
      stem: '以下哪个关键字用于定义 Python 函数？',
      options: ['def', 'lambda', 'function', 'func'], answer: 0,
      analysis: 'Python 使用 def 关键字定义函数；lambda 用于定义匿名函数，不是定义普通函数的语句。',
      difficulty: 'easy', knowledge: '函数', status: 'active'
    },
    {
      id: 'q3', directionId: 'ai-fullstack', stageId: 'ai-s1', type: 'multi',
      stem: '以下关于 Python 字典（dict）的说法，正确的有哪些？',
      options: ['字典的键必须是可哈希对象', '字典中的键可以重复', '可以通过键快速查找对应的值', 'Python 3.7+ 中字典保持插入顺序'],
      answer: [0, 2, 3],
      analysis: '字典的键必须可哈希且唯一，重复赋值会覆盖旧值；字典基于哈希表实现，按键查找效率高；Python 3.7+ 字典保持插入顺序。',
      difficulty: 'medium', knowledge: '字典', status: 'active'
    },
    {
      id: 'q4', directionId: 'ai-fullstack', stageId: 'ai-s1', type: 'short',
      stem: '请简述 Python 中深拷贝与浅拷贝的区别。',
      reference: '浅拷贝只复制最外层对象，内部嵌套对象仍共享引用；深拷贝会递归复制所有层级，新旧对象完全独立。可使用 copy.copy() 与 copy.deepcopy() 实现。',
      points: [
        { text: '浅拷贝只复制外层对象，内部嵌套对象仍共享引用', score: 4, keys: ['浅拷贝', '外层', '共享', '引用'] },
        { text: '深拷贝递归复制所有嵌套对象，新旧对象互不影响', score: 4, keys: ['深拷贝', '递归', '嵌套', '独立'] },
        { text: '能提到 copy 模块或典型适用场景', score: 2, keys: ['copy', 'deepcopy', '场景'] }
      ],
      analysis: '判断拷贝是否需要深层递归复制嵌套对象，是区分浅拷贝与深拷贝的关键。',
      difficulty: 'medium', knowledge: '拷贝机制', status: 'active'
    },
    // ===== AI 全栈 · 阶段二 =====
    {
      id: 'q5', directionId: 'ai-fullstack', stageId: 'ai-s2', type: 'single',
      stem: '在 FastAPI 中，用于定义 GET 请求路由的装饰器是？',
      options: ['@app.get("/items")', '@app.post("/items")', '@app.route("/items")', '@app.request("GET", "/items")'], answer: 0,
      analysis: 'FastAPI 通过 @app.get()、@app.post() 等与 HTTP 方法同名的装饰器声明路由。',
      difficulty: 'easy', knowledge: 'FastAPI 路由', status: 'active'
    },
    {
      id: 'q6', directionId: 'ai-fullstack', stageId: 'ai-s2', type: 'judge',
      stem: '在 Vue3 的 <script setup> 中，ref 定义的响应式数据在脚本里访问时需要写 .value，而在模板中会自动解包。',
      options: ['正确', '错误'], answer: 0,
      analysis: 'ref 返回一个带 .value 的响应式对象，脚本中需通过 .value 读写；模板中顶层 ref 会自动解包。',
      difficulty: 'medium', knowledge: 'Vue3 响应式', status: 'active'
    },
    {
      id: 'q7', directionId: 'ai-fullstack', stageId: 'ai-s2', type: 'multi',
      stem: '关于 RESTful API 设计规范，以下说法正确的有哪些？',
      options: ['使用名词表示资源，如 /users', '用 HTTP 方法表示操作，如 GET、POST、PUT、DELETE', 'URL 中应包含动词，如 /getUser', 'HTTP 状态码应能反映请求处理结果'],
      answer: [0, 1, 3],
      analysis: 'REST 风格强调用名词表示资源、用 HTTP 方法表达动作，并通过状态码表达结果；URL 中一般避免出现动词。',
      difficulty: 'medium', knowledge: 'RESTful 规范', status: 'active'
    },
    {
      id: 'q8', directionId: 'ai-fullstack', stageId: 'ai-s2', type: 'short',
      stem: '请说明 HTTP 状态码 401 与 403 的区别，并各举一个常见场景。',
      reference: '401 Unauthorized 表示请求未通过身份认证，例如未登录、Token 缺失或过期；403 Forbidden 表示身份已认证但无权访问该资源，例如普通用户访问管理员接口。',
      points: [
        { text: '401 表示未认证或身份凭证无效（未登录、Token 过期）', score: 4, keys: ['401', '未认证', '未登录', 'token', '过期'] },
        { text: '403 表示已认证但权限不足，禁止访问', score: 4, keys: ['403', '权限', '禁止', '无权'] },
        { text: '场景举例合理', score: 2, keys: ['管理员', '普通用户', '登录', '接口'] }
      ],
      analysis: '记忆要点：401 是“你是谁不清楚”，403 是“知道你是谁，但你不能看”。',
      difficulty: 'medium', knowledge: 'HTTP 基础', status: 'active'
    },
    // ===== AI 全栈 · 阶段三 =====
    {
      id: 'q9', directionId: 'ai-fullstack', stageId: 'ai-s3', type: 'single',
      stem: '在 RAG（检索增强生成）流程中，向量数据库的主要作用是？',
      options: ['训练大模型的参数', '存储并检索与问题语义相近的文档片段', '压缩大模型体积', '直接生成最终回答'], answer: 1,
      analysis: 'RAG 先把文档向量化存入向量数据库，回答问题时检索语义相近的片段作为上下文交给大模型生成答案。',
      difficulty: 'easy', knowledge: 'RAG', status: 'active'
    },
    {
      id: 'q10', directionId: 'ai-fullstack', stageId: 'ai-s3', type: 'multi',
      stem: '以下哪些做法有助于降低大模型应用中的“幻觉”问题？',
      options: ['提供检索到的可靠上下文', '要求模型在不确定时明确说明', '在 Prompt 中给出清晰的任务约束和示例', '提高 temperature 让回答更发散'],
      answer: [0, 1, 2],
      analysis: '提供可靠上下文、允许模型表达不确定、给出清晰约束都能减少幻觉；temperature 过高会增加随机性和不可靠输出。',
      difficulty: 'medium', knowledge: '大模型应用', status: 'active'
    },
    {
      id: 'q11', directionId: 'ai-fullstack', stageId: 'ai-s3', type: 'judge',
      stem: 'Prompt 中的 temperature 参数越高，模型输出通常越确定、越保守。',
      options: ['正确', '错误'], answer: 1,
      analysis: 'temperature 越高，采样随机性越强，输出越发散多变；需要稳定、确定输出时应使用较低 temperature。',
      difficulty: 'easy', knowledge: 'Prompt 参数', status: 'active'
    },
    {
      id: 'q12', directionId: 'ai-fullstack', stageId: 'ai-s3', type: 'short',
      stem: '请简述 RAG 与模型微调（Fine-tuning）各自的适用场景，以及为什么很多项目会优先选择 RAG。',
      reference: 'RAG 通过外挂知识库为模型提供实时、可更新、可溯源的知识，成本较低，适合私有知识问答和知识频繁更新的场景；微调通过训练调整模型参数，适合固定任务风格、输出格式或特定领域能力的对齐，成本更高且知识更新不便。很多项目优先选择 RAG，是因为知识更新快、可溯源、成本低。',
      points: [
        { text: '说明 RAG 的特点与适用场景（外挂知识库、实时更新、可溯源）', score: 4, keys: ['rag', '知识库', '实时', '更新', '溯源'] },
        { text: '说明微调的特点与适用场景（改变模型参数/风格/任务对齐）', score: 3, keys: ['微调', '参数', '风格', '格式', '任务'] },
        { text: '解释优先选 RAG 的原因（更新快、可溯源、成本低）', score: 3, keys: ['成本', '更新', '溯源', '优先'] }
      ],
      analysis: '答题结构建议：先分别说明两者定位与场景，再给出优先选择 RAG 的三点理由。',
      difficulty: 'hard', knowledge: 'RAG 与微调', status: 'active'
    },
    // ===== Agent 开发 · 阶段一 =====
    {
      id: 'q13', directionId: 'agent', stageId: 'ag-s1', type: 'single',
      stem: '大模型应用中的“上下文窗口（Context Window）”指的是？',
      options: ['模型一次能够处理的输入与输出 token 总量', '模型的训练数据规模', '服务器的并发连接数', '系统提示词的字符数'], answer: 0,
      analysis: '上下文窗口指单次推理时模型可以接收和生成的 token 上限，包含系统提示、历史对话、检索内容与输出。',
      difficulty: 'easy', knowledge: '大模型基础', status: 'active'
    },
    {
      id: 'q14', directionId: 'agent', stageId: 'ag-s1', type: 'judge',
      stem: 'Few-shot Prompt 指在提示词中给出少量示例，引导模型按照示例完成任务。',
      options: ['正确', '错误'], answer: 0,
      analysis: 'Few-shot 即“少样本提示”，在 Prompt 中提供少量输入输出示例，帮助模型理解任务模式与输出格式。',
      difficulty: 'easy', knowledge: 'Prompt 工程', status: 'active'
    },
    {
      id: 'q15', directionId: 'agent', stageId: 'ag-s1', type: 'multi',
      stem: '以下哪些属于 Prompt 工程中常用的技巧？',
      options: ['明确角色与任务目标', '提供输出格式要求与示例', '把复杂任务拆分为多个步骤', '尽量使用模糊、开放的表述以激发模型'], answer: [0, 1, 2],
      analysis: '清晰的角色与目标、明确的输出格式、任务拆解都有助于提升输出质量；模糊表述通常会让模型更难理解需求。',
      difficulty: 'medium', knowledge: 'Prompt 工程', status: 'active'
    },
    {
      id: 'q16', directionId: 'agent', stageId: 'ag-s1', type: 'short',
      stem: '什么是结构化输出（Structured Output）？在工程实践中为什么需要它？',
      reference: '结构化输出是让大模型按照预定义的结构（如 JSON Schema、固定字段）返回结果，而不是自由文本。工程实践中，结构化输出便于程序稳定解析、校验字段合法性，并能直接对接下游业务逻辑，降低集成成本和解析失败率。',
      points: [
        { text: '准确说明结构化输出的含义（按预定义格式/JSON 返回）', score: 5, keys: ['json', '结构', '格式', 'schema', '字段'] },
        { text: '说明工程价值（便于解析、校验、稳定集成）', score: 5, keys: ['解析', '校验', '集成', '稳定', '业务'] }
      ],
      analysis: '回答时可结合 Function Calling 或 JSON Schema 参数约束等实际做法展开。',
      difficulty: 'medium', knowledge: '结构化输出', status: 'active'
    },
    // ===== Agent 开发 · 阶段二 =====
    {
      id: 'q17', directionId: 'agent', stageId: 'ag-s2', type: 'single',
      stem: 'ReAct 框架中 Agent 的主要循环过程是？',
      options: ['思考（Reason）→ 行动（Act）→ 观察（Observe）', '训练 → 推理 → 部署', '编码 → 测试 → 上线', '检索 → 排序 → 生成'], answer: 0,
      analysis: 'ReAct 让模型交替进行推理与行动：先思考下一步，再调用工具行动，观察结果后继续推理，直到完成任务。',
      difficulty: 'easy', knowledge: 'Agent 范式', status: 'active'
    },
    {
      id: 'q18', directionId: 'agent', stageId: 'ag-s2', type: 'multi',
      stem: '在 Agent 系统中，以下哪些通常可以作为“工具（Tool）”供模型调用？',
      options: ['搜索接口', '数据库查询', '代码执行器', '模型自身的参数更新'], answer: [0, 1, 2],
      analysis: '搜索接口、数据库查询、代码执行器都可以封装为工具供 Agent 调用；模型参数更新属于训练行为，不是工具调用。',
      difficulty: 'medium', knowledge: '工具调用', status: 'active'
    },
    {
      id: 'q19', directionId: 'agent', stageId: 'ag-s2', type: 'short',
      stem: '请简述 RAG 和 Agent 的关系与区别，并说明一个结合两者的应用场景。',
      reference: 'RAG 主要解决知识获取与注入问题，让模型基于检索到的事实回答问题；Agent 强调模型自主规划、调用工具并根据反馈多步完成任务。两者可以结合，例如让 Agent 根据问题判断何时调用 RAG 工具检索企业知识库，再调用其他工具完成后续操作。',
      points: [
        { text: '说明 RAG 的定位（知识检索与注入、基于事实回答）', score: 3, keys: ['rag', '检索', '知识', '事实'] },
        { text: '说明 Agent 的定位（自主规划、调用工具、多步执行）', score: 4, keys: ['agent', '规划', '工具', '多步', '自主'] },
        { text: '给出合理的结合场景', score: 3, keys: ['结合', '场景', '知识库', '客服', '查询'] }
      ],
      analysis: '可把 RAG 理解为 Agent 可调用的一种“知识型工具”，二者是能力互补关系。',
      difficulty: 'hard', knowledge: 'RAG 与 Agent', status: 'active'
    },
    // ===== Java 开发 · 阶段一 =====
    {
      id: 'q20', directionId: 'java', stageId: 'jv-s1', type: 'single',
      stem: '在 Java 中，以下哪个关键字用于继承一个类？',
      options: ['extends', 'implements', 'inherits', 'super'], answer: 0,
      analysis: '类继承使用 extends；implements 用于实现接口；super 用于访问父类成员。',
      difficulty: 'easy', knowledge: '面向对象', status: 'active'
    },
    {
      id: 'q21', directionId: 'java', stageId: 'jv-s1', type: 'judge',
      stem: 'Java 中 String 是不可变类，对 String 做拼接操作会产生新的字符串对象。',
      options: ['正确', '错误'], answer: 0,
      analysis: 'String 内容不可变，每次拼接都会生成新对象；频繁拼接应使用 StringBuilder / StringBuffer。',
      difficulty: 'easy', knowledge: 'String', status: 'active'
    },
    {
      id: 'q22', directionId: 'java', stageId: 'jv-s1', type: 'multi',
      stem: '以下哪些属于 Java 集合框架中的接口或实现类？',
      options: ['ArrayList', 'HashMap', 'LinkedList', 'SpringContext'], answer: [0, 1, 2],
      analysis: 'ArrayList、LinkedList 是 List 的实现，HashMap 是 Map 的实现；SpringContext 不是 Java 集合框架的类。',
      difficulty: 'easy', knowledge: '集合框架', status: 'active'
    },
    {
      id: 'q23', directionId: 'java', stageId: 'jv-s1', type: 'short',
      stem: '请简述 Java 中 == 与 equals() 的区别。',
      reference: '== 用于比较基本类型的值，或比较引用类型对象的内存地址是否相同；equals() 是 Object 中定义的方法，默认实现与 == 一致，String 等类重写后比较对象内容。自定义类通常需要重写 equals()，并同时重写 hashCode()。',
      points: [
        { text: '== 比较基本类型的值或引用类型的内存地址', score: 4, keys: ['==', '地址', '基本类型', '值', '引用'] },
        { text: 'equals 默认比较地址，重写后通常比较内容', score: 4, keys: ['equals', '内容', '重写', '默认'] },
        { text: '提到重写 equals 时通常同时重写 hashCode', score: 2, keys: ['hashcode'] }
      ],
      analysis: '这是 Java 面试高频题，建议同时说明 equals 与 hashCode 的契约关系。',
      difficulty: 'medium', knowledge: 'Object 方法', status: 'active'
    },
    // ===== Java 开发 · 阶段二 =====
    {
      id: 'q24', directionId: 'java', stageId: 'jv-s2', type: 'single',
      stem: '在 MySQL 中，以下哪种索引类型最适合加速范围查询（如 WHERE age > 18）？',
      options: ['B+Tree 索引', '哈希索引', '全文索引', '空间索引'], answer: 0,
      analysis: 'InnoDB 默认使用 B+Tree 索引，叶子节点有序且通过链表相连，适合范围查询与排序；哈希索引只支持等值查询。',
      difficulty: 'medium', knowledge: 'MySQL 索引', status: 'active'
    },
    {
      id: 'q25', directionId: 'java', stageId: 'jv-s2', type: 'multi',
      stem: '以下哪些措施有助于提升 MySQL 慢查询性能？',
      options: ['为高频查询条件建立合适的索引', '避免 SELECT *，只查询需要的列', '使用 EXPLAIN 分析执行计划', '无条件使用 LIKE \'%关键字%\' 进行模糊查询'], answer: [0, 1, 2],
      analysis: '前三个选项都是常见优化手段；以通配符开头的 LIKE 查询通常无法使用索引，会导致全表扫描。',
      difficulty: 'medium', knowledge: 'SQL 优化', status: 'active'
    },
    {
      id: 'q26', directionId: 'java', stageId: 'jv-s2', type: 'judge',
      stem: 'Redis 默认将数据存储在内存中，因此读写性能较高，但断电或进程异常退出时内存数据可能丢失。',
      options: ['正确', '错误'], answer: 0,
      analysis: 'Redis 是内存数据库，性能高的同时需要结合 RDB / AOF 持久化机制来降低数据丢失风险。',
      difficulty: 'easy', knowledge: 'Redis 基础', status: 'active'
    },
    {
      id: 'q27', directionId: 'java', stageId: 'jv-s2', type: 'short',
      stem: '请简述缓存穿透与缓存击穿的含义及常见应对方案。',
      reference: '缓存穿透是指查询不存在的数据，缓存和数据库都没有，请求会直达数据库；可用布隆过滤器提前拦截或缓存空值。缓存击穿是指某个热点 key 过期的瞬间，大量请求同时打到数据库；可用互斥锁重建缓存或设置热点 key 不过期。',
      points: [
        { text: '缓存穿透：查询不存在的数据直达数据库；方案如布隆过滤器、缓存空值', score: 5, keys: ['穿透', '不存在', '布隆', '空值'] },
        { text: '缓存击穿：热点 key 过期瞬间大量请求打到数据库；方案如互斥锁、热点不过期', score: 5, keys: ['击穿', '热点', '过期', '互斥', '锁'] }
      ],
      analysis: '注意区分缓存穿透（数据本身不存在）与缓存击穿（热点 key 过期），另有缓存雪崩（大量 key 同时过期）。',
      difficulty: 'hard', knowledge: 'Redis 缓存问题', status: 'active'
    }
  ];
  // 未在种子错题中使用的题目保持启用
  const extraQ = {
    id: 'q28', directionId: 'ai-fullstack', stageId: 'ai-s3', type: 'judge',
    stem: '在调用大模型 API 时，将 API Key 直接写在前端页面代码中是安全的做法。',
    options: ['正确', '错误'], answer: 1,
    analysis: 'API Key 属于敏感凭证，写在前端代码中会直接暴露给用户，应保存在服务端并通过后端代理调用大模型。',
    difficulty: 'easy', knowledge: '应用安全', status: 'active'
  };
  questions.push(extraQ);

  /* ---------------- 面试题库 ---------------- */
  const interviewQuestions = [
    // AI 全栈 · 阶段一
    {
      id: 'iq1', directionId: 'ai-fullstack', stageId: 'ai-s1', category: '表达沟通', difficulty: 'easy',
      question: '请做一个简短的自我介绍，重点介绍你的技术背景和为什么想学习 AI 全栈开发。',
      reference: '介绍自己的教育/工作背景与技术基础，说明当前掌握的语言或项目经验；表达对 AI 全栈开发的兴趣来源与职业目标，例如希望具备从后端、前端到大模型应用落地的完整能力；整体表达清晰、有条理，时间控制在 1-2 分钟。'
    },
    {
      id: 'iq2', directionId: 'ai-fullstack', stageId: 'ai-s1', category: '基础概念', difficulty: 'easy',
      question: '请解释 Python 中可变对象与不可变对象的区别，并各举一个例子。',
      reference: '可变对象创建后可以修改内部状态，如列表、字典、集合；不可变对象创建后内容不能改变，如整数、字符串、元组。函数传参时，可变对象在函数内修改会影响外部原对象，不可变对象则不会。'
    },
    {
      id: 'iq3', directionId: 'ai-fullstack', stageId: 'ai-s1', category: '场景设计', difficulty: 'medium',
      question: '有一个列表包含 10 万个整数，需要去重并保持原有顺序，你会怎么做？请说明思路和时间复杂度。',
      reference: '可以创建一个集合 seen 用于记录已出现的元素，再遍历原列表，若元素不在集合中则加入集合和结果列表，最终得到去重且保持顺序的结果。时间复杂度为 O(n)，空间复杂度为 O(n)。需要注意元素可哈希的前提，并处理空列表等边界情况。'
    },
    {
      id: 'iq4', directionId: 'ai-fullstack', stageId: 'ai-s1', category: '项目深挖', difficulty: 'medium',
      question: '请介绍一个你独立完成过的编程项目，你在其中承担了什么角色、遇到了什么问题、如何解决的？',
      reference: '按背景、目标、个人职责、技术方案、难点与解决方法、结果与收获的结构展开。重点突出个人贡献与问题定位过程，例如如何通过日志、调试或查阅文档定位问题，并说明最终效果和可以改进的地方。'
    },
    // AI 全栈 · 阶段二
    {
      id: 'iq5', directionId: 'ai-fullstack', stageId: 'ai-s2', category: '基础概念', difficulty: 'medium',
      question: '请说明 FastAPI 中依赖注入（Depends）的作用，并举例说明一个典型使用场景。',
      reference: '依赖注入用于把路由函数需要的公共逻辑或资源（如数据库会话、当前登录用户、权限校验、公共查询参数）声明为依赖项，由框架自动解析并注入。典型场景包括在接口中通过 Depends 获取数据库连接，或通过 Depends 校验用户身份与角色。优点是复用逻辑、便于测试与替换。'
    },
    {
      id: 'iq6', directionId: 'ai-fullstack', stageId: 'ai-s2', category: '场景设计', difficulty: 'medium',
      question: '前后端分离项目中，如何设计统一的接口返回格式和错误处理？',
      reference: '定义统一的响应结构，例如包含 code、message、data 三个字段；对业务错误与系统错误使用一致的错误码约定，并结合 HTTP 状态码表达请求结果；后端通过全局异常处理中间件统一捕获异常并返回标准化错误信息；前端封装请求拦截器统一处理错误码与提示，避免每个页面重复处理。'
    },
    {
      id: 'iq7', directionId: 'ai-fullstack', stageId: 'ai-s2', category: '基础概念', difficulty: 'easy',
      question: '请介绍 Vue3 中 ref 与 reactive 的区别，以及你在组件状态管理中的使用经验。',
      reference: 'ref 可以包装任意类型的值，在脚本中通过 .value 访问，模板中自动解包；reactive 基于 Proxy 实现，只适用于对象、数组等引用类型，访问时不需要 .value，但解构会丢失响应性。实际开发中基本类型常用 ref，对象表单常用 reactive，需要解构时配合 toRefs 使用。'
    },
    {
      id: 'iq8', directionId: 'ai-fullstack', stageId: 'ai-s2', category: '项目深挖', difficulty: 'medium',
      question: '在开发任务管理系统项目时，你遇到的最棘手的前后端联调问题是什么？如何定位和解决的？',
      reference: '描述具体问题现象，如跨域请求被拦截、接口字段不一致、登录态丢失或时间格式错误；说明排查过程，例如通过浏览器开发者工具查看网络请求与响应、对照接口文档确认字段、检查请求头与代理配置；说明最终解决方案与后续预防措施，如统一接口文档、封装请求层、约定字段命名。'
    },
    // AI 全栈 · 阶段三
    {
      id: 'iq9', directionId: 'ai-fullstack', stageId: 'ai-s3', category: '基础概念', difficulty: 'medium',
      question: '什么是 RAG？请描述一个完整的 RAG 问答链路包含哪些环节。',
      reference: 'RAG 即检索增强生成，先从外部知识库检索与问题相关的内容，再把这些内容作为上下文交给大模型生成回答。完整链路包括：文档采集与清洗、文本切分、向量化并写入向量数据库、用户提问向量化、相似度检索与重排、组装提示词交给大模型生成回答、以及引用溯源与效果评估。'
    },
    {
      id: 'iq10', directionId: 'ai-fullstack', stageId: 'ai-s3', category: '场景设计', difficulty: 'hard',
      question: '如果让你设计一个面向企业内部文档的 AI 问答助手，你会如何设计整体架构和关键流程？',
      reference: '先明确用户与权限范围，文档入库流程包括采集、解析清洗、切分、向量化与索引；问答流程包括问题理解、权限过滤检索、重排、构造上下文与提示词、调用大模型生成并附引用；同时考虑增量更新、多轮对话、无答案兜底、敏感信息权限控制、回答质量评估与日志监控。'
    },
    {
      id: 'iq11', directionId: 'ai-fullstack', stageId: 'ai-s3', category: '项目深挖', difficulty: 'medium',
      question: '在调用大模型 API 时，如何保证输出格式稳定、可解析？请分享你的实践经验。',
      reference: '在提示词中明确输出格式与字段要求，并给出示例；优先使用模型或 SDK 提供的结构化输出 / JSON Schema 能力；设置较低的 temperature 减少随机性；在服务端对返回结果做解析校验，解析失败时进行重试或降级处理；记录失败样例并持续优化提示词与约束。'
    },
    {
      id: 'iq12', directionId: 'ai-fullstack', stageId: 'ai-s3', category: '项目深挖', difficulty: 'hard',
      question: '请介绍你做过的最有代表性的 AI 应用项目，重点说明技术选型理由和最终效果。',
      reference: '说明项目背景与要解决的问题；介绍整体方案与技术选型，并说明为什么选择这些技术（如 FastAPI 轻量高效、向量数据库适合检索、Prompt 方案便于迭代）；描述个人负责部分与关键难点；给出可量化的效果或用户反馈，并复盘不足与改进方向。'
    },
    // Agent · 阶段一
    {
      id: 'iq13', directionId: 'agent', stageId: 'ag-s1', category: '基础概念', difficulty: 'easy',
      question: '请解释 Prompt 中 Zero-shot、Few-shot 与 Chain-of-Thought 的区别与适用场景。',
      reference: 'Zero-shot 不提供示例，直接给出任务描述，适合模型熟悉的简单任务；Few-shot 提供少量输入输出示例，帮助模型理解任务模式与格式，适合格式要求明确的场景；Chain-of-Thought 引导模型分步推理，适合数学、逻辑推理等复杂问题，但会增加输出长度与成本。'
    },
    {
      id: 'iq14', directionId: 'agent', stageId: 'ag-s1', category: '场景设计', difficulty: 'medium',
      question: '如果模型总是忽略你 Prompt 中的部分约束，你会如何排查和优化提示词？',
      reference: '先确认约束是否表述清晰、是否过多或互相冲突；把最重要的约束放在靠前或显著位置，并用分点、编号、示例强化；明确输出格式与拒绝条件；减少无关上下文，控制提示词长度；通过对比测试不同版本验证效果，必要时引入结构化输出或后置校验与重试。'
    },
    {
      id: 'iq15', directionId: 'agent', stageId: 'ag-s1', category: '项目深挖', difficulty: 'medium',
      question: '请介绍你使用大模型解决过的一个实际问题，说明你的思路和效果验证方式。',
      reference: '描述问题背景与目标，说明为什么选择大模型方案；介绍提示词设计、输入输出约束与迭代过程；说明如何评估效果，例如构造测试样例、统计准确率或人工评估、对比优化前后的差异；总结经验与可改进点。'
    },
    // Agent · 阶段二
    {
      id: 'iq16', directionId: 'agent', stageId: 'ag-s2', category: '基础概念', difficulty: 'medium',
      question: '请解释 Agent 中的 ReAct 模式，并说明它与普通单轮问答的区别。',
      reference: 'ReAct 模式让模型交替进行推理（Reason）与行动（Act），并在每次行动后观察环境返回的结果，再决定下一步，直到完成任务。普通单轮问答通常只根据输入直接生成答案，不能主动调用工具或根据反馈调整；ReAct Agent 可以多步规划、调用外部工具并利用观察结果修正行动。'
    },
    {
      id: 'iq17', directionId: 'agent', stageId: 'ag-s2', category: '场景设计', difficulty: 'hard',
      question: '如何为一个客服 Agent 设计工具调用与权限边界，避免误操作？',
      reference: '按最小权限原则划分工具能力，查询类与写入类工具分开授权；对高风险操作（退款、修改订单、删除数据）增加二次确认、额度限制或人工审批；对工具参数做严格校验，防止越权访问其他用户数据；记录完整的调用日志便于审计；设计失败兜底与人工转接机制，并在提示词与代码层同时约束行为。'
    },
    {
      id: 'iq18', directionId: 'agent', stageId: 'ag-s2', category: '项目深挖', difficulty: 'hard',
      question: '请描述一个多智能体协作场景，说明角色分工、通信方式以及可能出现的失败情况。',
      reference: '例如智能客服团队：接待 Agent 负责理解用户意图与分流，检索 Agent 负责查询知识库，工单 Agent 负责创建与跟进工单，质检 Agent 负责复核回答。角色之间通过共享消息、任务队列或结构化结果通信。可能的失败包括角色职责重叠、死循环或重复调用、上下文丢失、错误传播与成本失控，需要设置轮次上限、状态校验、人工介入与日志追踪。'
    },
    // Java · 阶段一
    {
      id: 'iq19', directionId: 'java', stageId: 'jv-s1', category: '基础概念', difficulty: 'easy',
      question: '请解释 Java 中重载（Overload）与重写（Override）的区别。',
      reference: '重载发生在同一个类中，方法名相同但参数列表不同（参数个数、类型或顺序不同），与返回值和访问修饰符无关，编译期确定调用哪个方法；重写发生在子类与父类之间，方法名、参数列表相同，返回类型兼容，访问权限不能更严格，运行期根据对象实际类型动态绑定。'
    },
    {
      id: 'iq20', directionId: 'java', stageId: 'jv-s1', category: '基础概念', difficulty: 'medium',
      question: 'HashMap 的底层数据结构是什么？JDK 1.8 做了哪些优化？',
      reference: 'JDK 1.8 中 HashMap 底层是数组 + 链表 + 红黑树。通过 key 的 hashCode 计算桶下标，发生哈希冲突时以链表存储；当链表长度达到阈值（默认 8）且数组长度不小于 64 时转为红黑树，查询复杂度由 O(n) 降为 O(log n)。此外 1.8 优化了扩容机制，使用位运算判断是否需要迁移，并保持了元素相对顺序，减少并发扩容时链表成环问题。'
    },
    {
      id: 'iq21', directionId: 'java', stageId: 'jv-s1', category: '项目深挖', difficulty: 'medium',
      question: '请介绍一个你用 Java 完成的课程设计或项目，说明你负责的模块和遇到的难点。',
      reference: '按项目背景、整体架构、个人负责模块、技术实现、难点与解决方案、结果与收获展开。难点可以围绕并发处理、数据库设计、接口设计或异常处理展开，说明定位问题的过程与验证结果。'
    },
    // Java · 阶段二
    {
      id: 'iq22', directionId: 'java', stageId: 'jv-s2', category: '基础概念', difficulty: 'medium',
      question: '请说明 Spring Boot 自动配置的基本原理。',
      reference: 'Spring Boot 启动时会通过 @SpringBootApplication 中的 @EnableAutoConfiguration 加载自动配置类，借助 META-INF/spring.factories（2.7 前）或 AutoConfiguration.imports 文件读取候选配置；再结合 @Conditional 系列条件注解，根据类路径依赖、Bean 是否存在、配置属性等条件决定是否生效，并通过 @ConfigurationProperties 绑定配置，从而实现“引入依赖即可用”的约定优于配置。'
    },
    {
      id: 'iq23', directionId: 'java', stageId: 'jv-s2', category: '场景设计', difficulty: 'hard',
      question: '设计一个秒杀系统的库存扣减方案，如何避免超卖并保证性能？',
      reference: '使用 Redis 预扣库存，通过 Lua 脚本保证查询与扣减的原子性，避免并发超卖；扣减成功后异步写入消息队列，由下游服务落库并创建订单，实现削峰填谷；数据库层面使用乐观锁或库存字段条件更新作为兜底；对热点商品做库存分段或本地缓存；接口限流防刷，并通过唯一订单号与消息幂等保证最终一致性。'
    },
    {
      id: 'iq24', directionId: 'java', stageId: 'jv-s2', category: '项目深挖', difficulty: 'medium',
      question: '在项目中使用 Redis 时，你如何处理缓存与数据库的一致性问题？',
      reference: '常用策略是更新数据库后删除缓存（Cache Aside），读请求未命中时回填缓存，并为缓存设置合理过期时间兜底；对于一致性要求较高的场景可使用延迟双删或订阅 binlog 异步删除缓存；结合重试机制处理删除失败；根据业务容忍度在强一致与最终一致之间取舍，并防止缓存穿透、击穿与雪崩。'
    }
  ];

  /* ---------------- 学员数据 ---------------- */
  const students = [
    {
      id: 's1', name: '林小舟', phone: '138****6721', email: 'linxz@example.com',
      regDate: '2026-09-12', lastActive: '2026-12-22 09:40', status: 'active',
      directionId: 'ai-fullstack', currentStage: '阶段二 · Web 前后端基础',
      progress: 25, completedCourses: 3, accuracy: 78, interviewCount: 1, avgScore: 79
    },
    {
      id: 's2', name: '陈一鸣', phone: '139****2048', email: 'chenym@example.com',
      regDate: '2026-10-03', lastActive: '2026-12-22 08:55', status: 'active',
      directionId: 'java', currentStage: '阶段一 · Java 语言基础',
      progress: 33, completedCourses: 2, accuracy: 84, interviewCount: 2, avgScore: 72
    },
    {
      id: 's3', name: '苏晚晴', phone: '186****9310', email: 'suwq@example.com',
      regDate: '2026-10-18', lastActive: '2026-12-21 22:12', status: 'active',
      directionId: 'agent', currentStage: '阶段二 · RAG 与 Agent 实战',
      progress: 50, completedCourses: 3, accuracy: 71, interviewCount: 1, avgScore: 81
    },
    {
      id: 's4', name: '周知行', phone: '135****7782', email: 'zhouzx@example.com',
      regDate: '2026-11-02', lastActive: '2026-12-21 19:30', status: 'active',
      directionId: 'ai-fullstack', currentStage: '阶段一 · Python 编程基础',
      progress: 11, completedCourses: 1, accuracy: 65, interviewCount: 0, avgScore: 0
    },
    {
      id: 's5', name: '何思远', phone: '152****4601', email: 'hesy@example.com',
      regDate: '2026-11-11', lastActive: '2026-12-20 16:05', status: 'active',
      directionId: 'java', currentStage: '阶段二 · 数据库与 Spring Boot',
      progress: 66, completedCourses: 4, accuracy: 88, interviewCount: 2, avgScore: 85
    },
    {
      id: 's6', name: '顾清和', phone: '177****3820', email: 'guqh@example.com',
      regDate: '2026-11-26', lastActive: '2026-12-19 11:48', status: 'active',
      directionId: 'agent', currentStage: '阶段一 · 大模型与 Prompt 基础',
      progress: 17, completedCourses: 1, accuracy: 60, interviewCount: 1, avgScore: 68
    },
    {
      id: 's7', name: '赵星野', phone: '188****0164', email: 'zhaoxy@example.com',
      regDate: '2026-12-01', lastActive: '2026-12-05 14:20', status: 'disabled',
      directionId: 'java', currentStage: '阶段一 · Java 语言基础',
      progress: 0, completedCourses: 0, accuracy: 0, interviewCount: 0, avgScore: 0
    }
  ];

  /* ---------------- 后台用户 / 角色 / 日志 ---------------- */
  const permissions = [
    { id: 'dashboard', name: '数据看板', group: '概览' },
    { id: 'subject', name: '学科管理', group: '内容运营' },
    { id: 'route', name: '学习路线管理', group: '内容运营' },
    { id: 'course', name: 'B 站课程库', group: '内容运营' },
    { id: 'question', name: '刷题题库', group: '内容运营' },
    { id: 'interview', name: '面试题库', group: '内容运营' },
    { id: 'student', name: '学员管理', group: '用户与权限' },
    { id: 'user', name: '系统用户', group: '用户与权限' },
    { id: 'role', name: '角色管理', group: '用户与权限' },
    { id: 'log', name: '操作日志', group: '系统' }
  ];

  const roles = [
    {
      id: 'r1', name: '超级管理员', desc: '拥有系统全部功能权限，可管理用户、角色及所有业务内容。',
      builtin: true, perms: permissions.map(p => p.id)
    },
    {
      id: 'r2', name: '运营主管', desc: '负责日常运营管理，可管理内容、学员并查看数据看板与操作日志。',
      builtin: false, perms: ['dashboard', 'subject', 'route', 'course', 'question', 'interview', 'student', 'log']
    },
    {
      id: 'r3', name: '内容运营', desc: '负责学科、课程、学习路线、题库与面试题库的日常维护。',
      builtin: false, perms: ['subject', 'route', 'course', 'question', 'interview']
    },
    {
      id: 'r4', name: '教研老师', desc: '负责刷题题库与面试题库的题目建设，可查看数据看板。',
      builtin: false, perms: ['dashboard', 'question', 'interview']
    }
  ];

  const users = [
    { id: 'u1', name: '沈知远', account: 'shenzy', email: 'shenzy@yunshu.cn', roleId: 'r1', status: 'active', lastLogin: '2026-12-22 08:32' },
    { id: 'u2', name: '唐若溪', account: 'tangrx', email: 'tangrx@yunshu.cn', roleId: 'r2', status: 'active', lastLogin: '2026-12-22 09:05' },
    { id: 'u3', name: '陆景明', account: 'lujm', email: 'lujm@yunshu.cn', roleId: 'r3', status: 'active', lastLogin: '2026-12-21 18:47' },
    { id: 'u4', name: '宋词', account: 'songci', email: 'songci@yunshu.cn', roleId: 'r4', status: 'active', lastLogin: '2026-12-21 15:20' }
  ];

  const logs = [
    { id: 'l1', time: '2026-12-22 09:12', userId: 'u3', userName: '陆景明', roleName: '内容运营', module: '刷题题库', action: '新增题目', target: '《请简述 RAG 与模型微调各自的适用场景…》', ip: '10.12.3.41', result: '成功' },
    { id: 'l2', time: '2026-12-22 09:05', userId: 'u2', userName: '唐若溪', roleName: '运营主管', module: '系统', action: '登录后台', target: '管理后台', ip: '10.12.3.18', result: '成功' },
    { id: 'l3', time: '2026-12-21 18:40', userId: 'u3', userName: '陆景明', roleName: '内容运营', module: 'B 站课程库', action: '编辑课程', target: '《RAG 知识库问答系统实战》', ip: '10.12.3.41', result: '成功' },
    { id: 'l4', time: '2026-12-21 16:22', userId: 'u4', userName: '宋词', roleName: '教研老师', module: '面试题库', action: '新增面试题', target: '《请说明 Spring Boot 自动配置的基本原理。》', ip: '10.12.3.56', result: '成功' },
    { id: 'l5', time: '2026-12-21 14:08', userId: 'u2', userName: '唐若溪', roleName: '运营主管', module: '学员管理', action: '禁用学员', target: '赵星野（188****0164）', ip: '10.12.3.18', result: '成功' },
    { id: 'l6', time: '2026-12-20 17:35', userId: 'u3', userName: '陆景明', roleName: '内容运营', module: '学习路线管理', action: '调整阶段顺序', target: 'AI 全栈开发', ip: '10.12.3.41', result: '成功' },
    { id: 'l7', time: '2026-12-20 11:16', userId: 'u1', userName: '沈知远', roleName: '超级管理员', module: '角色管理', action: '编辑角色权限', target: '教研老师', ip: '10.12.3.02', result: '成功' },
    { id: 'l8', time: '2026-12-19 20:02', userId: 'u1', userName: '沈知远', roleName: '超级管理员', module: '系统用户', action: '新增系统用户', target: '宋词（songci）', ip: '10.12.3.02', result: '成功' }
  ];

  /* ---------------- 学员学习状态（演示账号：林小舟） ---------------- */
  const learner = {
    profile: {
      name: '林小舟', nickname: '小舟', phone: '138****6721', email: 'linxz@example.com',
      bio: '正在学习 AI 全栈开发，目标是一名 AI 应用工程师。'
    },
    completed: ['c1', 'c2', 'c4'],
    started: ['c3', 'c5'],
    completedAt: { c1: '2026-12-10', c2: '2026-12-16', c4: '2026-12-20' },
    mistakes: [
      { questionId: 'q3', wrongCount: 1, addedAt: '2026-12-18', lastWrongAt: '2026-12-18' },
      { questionId: 'q10', wrongCount: 1, addedAt: '2026-12-19', lastWrongAt: '2026-12-19' }
    ],
    practiceRecords: [
      { id: 'pr1', date: '2026-12-21 21:10', directionId: 'ai-fullstack', stageId: 'ai-s1', total: 4, correct: 3, durationSec: 322 },
      { id: 'pr2', date: '2026-12-18 19:45', directionId: 'ai-fullstack', stageId: 'ai-s2', total: 4, correct: 3, durationSec: 410 }
    ],
    seedInterview: {
      id: 'iv-seed-1', directionId: 'ai-fullstack', stageId: 'ai-s1',
      date: '2026-12-19 20:15', durationSec: 512,
      questionIds: ['iq1', 'iq2', 'iq3', 'iq4'],
      answers: [
        '你好，我叫林小舟，目前是一名前端开发工程师，有两年 Web 开发经验，熟悉 JavaScript、Vue 和基础的 Python。平时对 AI 应用很感兴趣，希望系统学习 AI 全栈开发，掌握从后端接口、前端页面到大模型应用落地的完整能力，未来成为一名 AI 应用工程师。',
        '可变对象创建后可以修改内部内容，比如列表、字典、集合，修改后原对象会变化；不可变对象创建后内容不能改变，比如整数、字符串、元组。函数传参时，如果把列表传进去并在函数里修改，外部也会看到变化；而传入整数或字符串则不会影响外部变量，因为相当于创建了新的对象。',
        '我会创建一个集合 seen 来记录已经出现过的数字，再创建一个新的结果列表。遍历原来的 10 万个整数，如果当前数字不在集合中，就把它加入集合和结果列表；如果已经存在就跳过。这样一次遍历就能完成去重并保持原来的顺序，时间复杂度是 O(n)，空间复杂度也是 O(n)。要注意元素需要是可哈希的类型，空列表直接返回空列表。',
        '我独立完成过一个个人博客系统，使用 Vue3 做前端、FastAPI 做后端，我负责整体设计和开发。当时遇到的最大问题是文章列表分页接口返回的数据顺序不稳定，我通过查看日志和数据库执行计划，发现查询没有指定排序字段，加上按创建时间倒序排序后解决了问题。这个项目让我熟悉了前后端联调、接口设计和数据库查询优化，后续我还想加入评论和搜索功能。'
      ]
    },
    activeInterview: null,
    activities: [
      { id: 'a1', type: 'interview', text: '完成 AI 面试「AI 全栈开发 · 阶段一」，综合得分 79 分', time: '2026-12-19 20:24' },
      { id: 'a2', type: 'practice', text: '完成刷题练习「阶段二 · Web 前后端基础」，答对 3 / 4 题', time: '2026-12-18 19:53' },
      { id: 'a3', type: 'complete', text: '完成课程《FastAPI 从入门到实战：RESTful 接口开发》', time: '2026-12-20 21:34' },
      { id: 'a4', type: 'complete', text: '完成课程《Python 数据结构与面向对象精讲》', time: '2026-12-16 20:12' },
      { id: 'a5', type: 'mistake', text: '错题本新增 2 道题目，记得及时复习', time: '2026-12-18 19:50' }
    ]
  };

  YS.seed = { directions, courses, questions, interviewQuestions, students, users, roles, permissions, logs, learner };
})();
