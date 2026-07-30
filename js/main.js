/* ==========================================================================
   Todo App — TaskStore 状态管理 + TodoUI 渲染逻辑
   依赖：jQuery 1.10.2（通过 $ 全局变量）
   ========================================================================== */

// ---------------------------------------------------------------------------
// TaskStore — 数据层：Task CRUD + localStorage 持久化
// ---------------------------------------------------------------------------
var TaskStore = (function () {
    'use strict';

    var STORAGE_KEY = 'todo-ui-0730-tasks';
    var _tasks = [];

    /**
     * 从 localStorage 加载数据，带容错校验
     */
    function load() {
        try {
            var raw = localStorage.getItem(STORAGE_KEY);
            if (raw === null) {
                _tasks = [];
                return;
            }
            var parsed = JSON.parse(raw);
            if (!$.isArray(parsed)) {
                _tasks = [];
                return;
            }
            _tasks = [];
            for (var i = 0; i < parsed.length; i++) {
                var item = parsed[i];
                if (typeof item.id === 'number' &&
                    typeof item.text === 'string' &&
                    typeof item.completed === 'boolean') {
                    _tasks.push({
                        id: item.id,
                        text: item.text,
                        completed: item.completed,
                        created_at: item.created_at || ''
                    });
                }
            }
        } catch (e) {
            _tasks = [];
        }
    }

    /**
     * 将内存数据序列化到 localStorage
     */
    function save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(_tasks));
        } catch (e) {
            // localStorage 不可用时静默降级
        }
    }

    /**
     * 获取所有任务
     */
    function getAll() {
        return _tasks;
    }

    /**
     * 新增任务
     */
    function add(text) {
        var task = {
            id: Date.now(),
            text: text,
            completed: false,
            created_at: new Date().toISOString()
        };
        _tasks.push(task);
        save();
        return task;
    }

    /**
     * 切换完成状态
     */
    function toggle(id) {
        for (var i = 0; i < _tasks.length; i++) {
            if (_tasks[i].id === id) {
                _tasks[i].completed = !_tasks[i].completed;
                save();
                return;
            }
        }
    }

    /**
     * 删除任务
     */
    function remove(id) {
        _tasks = _tasks.filter(function (t) { return t.id !== id; });
        save();
    }

    return {
        load: load,
        save: save,
        getAll: getAll,
        add: add,
        toggle: toggle,
        remove: remove
    };
})();

// ---------------------------------------------------------------------------
// TodoUI — 视图层：DOM 渲染 + 事件绑定
// ---------------------------------------------------------------------------
var TodoUI = (function () {
    'use strict';

    /**
     * 全量渲染待办列表
     */
    function renderAll() {
        var tasks = TaskStore.getAll();
        var $list = $('#todo-list');
        $list.empty();

        for (var i = 0; i < tasks.length; i++) {
            $list.append(createItem(tasks[i]));
        }
    }

    /**
     * 创建单条待办项 DOM
     */
    function createItem(task) {
        var $li = $('<li>').addClass('todo-item');
        $li.attr('data-id', task.id);

        var $check = $('<input>')
            .attr('type', 'checkbox')
            .addClass('todo-item__check')
            .prop('checked', task.completed);

        var $text = $('<span>')
            .addClass('todo-item__text')
            .text(task.text);

        var $delete = $('<button>')
            .addClass('todo-item__delete')
            .text('删除');

        if (task.completed) {
            $li.addClass('todo-item--completed');
        }

        $li.append($check, $text, $delete);
        return $li;
    }

    /**
     * 绑定事件代理（所有交互通过 #todo-app 冒泡处理）
     */
    function bindEvents() {
        var $app = $('#todo-app');

        // 添加按钮点击
        $app.on('click', '#todo-add-btn', function () {
            addTodo();
        });

        // 输入框回车
        $app.on('keypress', '#todo-input', function (e) {
            if (e.which === 13) {
                addTodo();
            }
        });

        // checkbox 切换完成状态
        $app.on('change', '.todo-item__check', function () {
            var id = $(this).closest('.todo-item').data('id');
            TaskStore.toggle(id);
            renderAll();
        });

        // 删除按钮
        $app.on('click', '.todo-item__delete', function () {
            var id = $(this).closest('.todo-item').data('id');
            TaskStore.remove(id);
            renderAll();
        });
    }

    /**
     * 处理新增待办：校验 → 写入 → 重渲染 → 清空输入框 → 聚焦
     */
    function addTodo() {
        var $input = $('#todo-input');
        var text = $.trim($input.val());
        if (text === '') {
            return;
        }
        TaskStore.add(text);
        renderAll();
        $input.val('').focus();
    }

    /**
     * 初始化：加载数据 → 绑定事件 → 首次渲染
     */
    function init() {
        TaskStore.load();
        bindEvents();
        renderAll();
    }

    return {
        init: init,
        renderAll: renderAll
    };
})();

// ---------------------------------------------------------------------------
// 入口：DOM Ready 后启动
// ---------------------------------------------------------------------------
$(document).ready(function () {
    TodoUI.init();
});
