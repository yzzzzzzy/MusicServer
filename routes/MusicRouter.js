var express = require('express');
var router = express.Router();
var db = require('../models/MysqlPool');
var fmt = require('../models/FormatDate');
var fs = require('fs');
var multiparty = require('multiparty');
router.post('/music/file', (req, resp) => {
    var column = req.query.column;
    var form = new multiparty.Form();
    form.uploadDir = './public/file';
    form.parse(req, (err, fields, files) => {
        for (var file of files.file) {
            var filename = file.originalFilename;
            fs.renameSync(file.path, form.uploadDir + '/' + filename);
            var logoUrl = 'http://10.171.153.253:3000/file/' + filename; //假设你的服务器运行在3000端口
            var sql = 'update tbl_music set logo =? where id=?';
            db.sql(sql, [logoUrl, column])
        }
        resp.json('/file/' + filename + '?column=' + column);
    });
});
//根据mid(主键id)查询音乐信息
router.get('/music/single', async (req, resp) => {
    var mid = req.query.mid //获取音乐ID
    var sql = 'select * from v_music where id=?' //查询单个音乐
    var result = await db.sql(sql, [mid]) //执行查询
    resp.json(result[0]) //返回查询结果
})

//技术栈: 网页+JS+Vue+Node+Express+MySQL+http+鸿蒙(IP地址)
router.get('/music/music', async (req, resp) => {
    var cid = req.query.cid; //鸿蒙app传过来的参数必须使用query来接收
    var sql = 'select * from v_music where cid=? order by id desc'
    resp.json(await db.sql(sql, [cid]))
})

router.get('/music/option', async (req, resp) => {
    var array = [] //最终要返回一个数组给网页
    var sql = 'select * from tbl_category'//查询所有类别
    for (var item of await db.sql(sql)) {
        array.push({
            label: item.category, //要显示的文字
            value: item.id //提交时要提交的数据
        })
    }
    resp.json({ cid: array })
})
//查询
router.get('/music', async (req, resp) => {
    var sql = 'select * from v_music order by id desc' //按照id倒序
    var result = fmt(await db.sql(sql)) //执行查询
    resp.json(result) //返回查询结果
})
//删除
router.get('/music/:id', async (req, resp) => {
    var id = req.params.id //获取地址中的变量
    var sql = 'delete from tbl_music where id=?' //删除语句
    await db.sql(sql, [id]) //执行删除语句
    resp.json(1) //操作成功
})
//添加
router.post('/music', async (req, resp) => {
    var title = req.body.title
    var content = req.body.content
    var price = req.body.price
    var logo = req.body.logo
    var cid = req.body.cid
    if (!title || !content) {
        return resp.json('请完善信息') //返回操作失败
    }
    var sql = 'insert into tbl_music (title, content, price, logo, cid, ctime) values (?, ?, ?, ?, ?, now())'
    await db.sql(sql, [title, content, price, logo, cid]) //执行插入语句
    resp.json(1) //操作成功
})
//修改
router.post('/music/:id', async (req, resp) => {
    var title = req.body.title
    var content = req.body.content
    var price = req.body.price
    var logo = req.body.logo
    var cid = req.body.cid
    var id = req.params.id
    if (!title || !content) {
        return resp.json('请完善信息') //返回操作失败
    }
    var sql = 'update tbl_music set title=?, content=?, price=?, logo=?, cid=? where id=?' //更新语句
    await db.sql(sql, [title, content, price, logo, cid, id]) //执行更新语句
    resp.json(1) //操作成功
})


module.exports = router