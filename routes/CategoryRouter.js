var express = require('express');
var router = express.Router();
var db = require('../models/MysqlPool');

//查询 get请求
router.get('/category', async (req, resp) => {
    resp.json(await db.sql('select * from tbl_category'))
})
//删除 get请求
router.get('/category/:id', async (req, resp) => {
    var id = req.params.id //获取地址中的变量
    var sql = 'delete from tbl_category where id=?' //删除语句
    await db.sql(sql, [id])
    resp.json(1) //操作成功
})
//添加 post请求
router.post('/category', async (req, resp) => {
    var category = req.body.category//接收提交过来的category
    if (!category) { //如果没有传递category
        return resp.json('请完善信息') //返回操作失败
    }
    var sql = 'insert into tbl_category (category) values (?)' //插入语句
    await db.sql(sql, [category]) //执行插入语句
    resp.json(1) //操作成功
})
//修改 post请求
router.post('/category/:id', async (req, resp) => {
    var category = req.body.category
    if (!category) { //如果没有传递category
        return resp.json('请完善信息')
    }
    var id = req.params.id
    var sql = 'update tbl_category set category=? where id=?' //更新语句
    await db.sql(sql, [category, id]) //执行更新语句
    resp.json(1) //操作成功
})
module.exports = router