#blockchain application

from flask import Flask, render_template, request
import sqlite3
import datetime

app = Flask(__name__)

@app.route("/",methods=["GET","POST"])
def index():
    return(render_template("index.html"))

@app.route("/main", methods=["GET","POST"])
def main():
    name = request.form.get("q")
    if name:
        t = datetime.datetime.now()
        conn = sqlite3.connect('user.db')
        c = conn.cursor()
        c.execute("INSERT INTO user (name,timestamp) values(?,?)",(name,t))
        conn.commit()
        c.close()
        conn.close()
    return(render_template("main.html"))

@app.route("/transferMoney", methods=["GET","POST"])
def transferMoney():
    return(render_template("transferMoney.html"))

@app.route("/storeMoney", methods=["GET","POST"])
def store():
    return(render_template("storeMoney.html"))

@app.route("/trackInvoice", methods=["GET","POST"])
def trackInvoice():
    return(render_template("trackInvoice.html"))

@app.route("/vote", methods=["GET", "POST"])
def vote():
    return render_template("vote.html")

@app.route("/log", methods=["GET","POST"])
def log():
    conn = sqlite3.connect('user.db')
    c = conn.cursor()
    c.execute("select * from user")
    r=""
    for row in c:
        print(row)
        r = r+str(row)
    c.close()
    conn.close()
    return(render_template("log.html",r=r, deleted_count=None))

@app.route("/deletelog", methods=["POST"])
def deleteLog():
    conn = sqlite3.connect('user.db')
    c = conn.cursor()
    c.execute("DELETE FROM user")
    deleted_count = c.rowcount
    conn.commit()
    c.close()
    conn.close()
    return render_template("log.html", r="", deleted_count=deleted_count)

if __name__ == "__main__":
    app.run()


