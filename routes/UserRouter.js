var express = require('express');//require 导入express框架
var router = express.Router();//express的路由
var db = require('../models/MysqlPool'); //导入MysqlPool模块
//路由提供地址/ellogin
router.get('/ellogin', async (req, resp) => {
    var username = req.query.username //接收地址中的username参数
    var password = req.query.password
    var status = req.query.status || '管理员' //接收地址中的status参数，如果没有传递则默认为管理员
    console.log(username, password, status)
    var sql = 'select * from tbl_user where username=? and password=? and status=?' //查询语句
    var result = await db.sql(sql, [username, password, status]) //等待数据库查询结果返回
    console.log(result)//看一下查询出了什么结果
    if (result.length == 0) { //找不到这个人，账号/密码有问题
        console.log('登陆失败/账号，密码有错')
        resp.json({ code: 0 }) //把resp.code返回给网页
    } else {
        console.log('登陆成功/打开系统主界面')
        resp.json({
            code: 1,
            user: result[0].username,
            uid: result[0].id
        })
    }
})

router.get('/getUser', async (req, resp) => {
    var uid = req.query.uid //获取用户id
    var result = await db.sql('select * from tbl_user where id=?', [uid]) //查询用户信息
    result = result[0]
    resp.json(result)
})

// 修改密码接口
router.get('/changePassword', async (req, resp) => {
    var uid = req.query.uid //用户ID
    var oldPassword = req.query.oldPassword //旧密码
    var newPassword = req.query.newPassword //新密码

    console.log('修改密码请求:', uid, oldPassword, newPassword)

    // 先验证旧密码是否正确
    var checkSql = 'select * from tbl_user where id=? and password=?'
    var checkResult = await db.sql(checkSql, [uid, oldPassword])

    if (checkResult.length == 0) {
        console.log('旧密码错误')
        resp.json({ code: 0, message: '旧密码错误' })
    } else {
        // 旧密码正确，更新为新密码
        var updateSql = 'update tbl_user set password=? where id=?'
        await db.sql(updateSql, [newPassword, uid])
        console.log('密码修改成功')
        resp.json({ code: 1, message: '密码修改成功' })
    }
})

router.get('/regist', async (req, resp) => {
    var username = req.query.username
    var password = req.query.password
    var status = req.query.status
    var sql = "insert into tbl_user(username,password,status) values(?,?,'用户')"
    await db.sql(sql, [username, password])
    var sql2 = 'select * from tbl_user where username = ? and password = ? and status = ?'
    var result = await db.sql(sql2, [username, password, status])



    console.log(result)
    if (result.length == 0) {//错误
        console.log('注册失败')
        resp.json({ code: 0 }) //把code=0返回给网页
    } else {
        console.log('注册成功')
        resp.json({
            code: 1,
            user: result[0].username,
            uid: result[0].id,

        }) //把code = 1 返回给网页
    }

})


//module 模块
//models 模型
module.exports = router //把路由导出