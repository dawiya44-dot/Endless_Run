var scenePlay = new Phaser.Class({
    Extends: Phaser.Scene,
    initialize: function ScenePlay (){
        Phaser.Scene.call(this, { "key": 'scenePlay' });
    },
    init: function (){},
    preload: function(){
        this.load.image('chara', 'assets/images/chara.png');
        this.load.image('fg_loop_back', 'assets/images/fg_loop_back.png');
        this.load.image('fg_loop', 'assets/images/fg_loop.png');
        this.load.image('obstc', 'assets/images/obstc.png');
        this.load.image('panel_skor', 'assets/images/panel_skor.png');
        this.load.audio('snd_dead', 'assets/audio/dead.mp3');
        this.load.audio('snd_klik_1', 'assets/audio/klik_1.mp3');
        this.load.audio('snd_klik_2', 'assets/audio/klik_2.mp3');
        this.load.audio('snd_klik_3', 'assets/audio/klik_3.mp3');
    },
    
    create: function(){
        this.timerHalangan = 0;
        this.halangan = [];
        this.background = [];
        this.isGameRunning = false;
        this.score = 0;

        // Menambahkan sprite karakter pada game
        this.chara = this.add.image(130, 768/2, 'chara');
        this.chara.setDepth(3);
        
        // Membuat scale karakter menjadi 0 (tidak terlihat)
        this.chara.setScale(0);

        // Membaca animasi awal disimpan ke charaTweens
        this.charaTweens = null;

        // Membuat panel nilai
        this.panel_score = this.add.image(1024/2, 60, 'panel_skor');
        this.panel_score.setOrigin(0.5);
        this.panel_score.setDepth(10);
        this.panel_score.setAlpha(0.8);

        // Membuat label nilai pada panel
        this.label_score = this.add.text(this.panel_score.x + 25, this.panel_score.y, this.score);
        this.label_score.setOrigin(0.5);
        this.label_score.setDepth(10);
        this.label_score.setFontSize(30);
        this.label_score.setTint(0xff732e);

        // =========== CUSTOM FUNCTION ===========
        this.gameOver = function(){
            let highScore = localStorage["highscore"] || 0;
            if(myScene.score > highScore){
                localStorage["highscore"] = myScene.score;
            }
            myScene.scene.start("sceneMenu");
        };

        // =========== DETEKSI USER INPUT ===========
        this.input.on('pointerup', function(pointer, currentlyOver){
            if(!this.isGameRunning) return;
        
            // Mengacak sound klik (0-2)
            this.snd_click[Math.floor(Math.random() * 3)].play();
            
            // Menghentikan tween pergerakan yang sedang berjalan sebelumnya (jika ada)
            if(this.charaTweens != null) this.charaTweens.stop();

            this.charaTweens = this.tweens.add({
                targets: this.chara,
                ease: 'Power1',
                duration: 750,
                y: this.chara.y + 200
            });
        }, this);

        var myScene = this;
        
        // Animasi scale karakter menjadi 1 (muncul secara kosmetik)
        this.tweens.add({
            delay: 250,
            targets: this.chara,
            ease: 'Back.Out',
            duration: 500,
            scaleX: 1,
            scaleY: 1,
            onComplete: function () {
                myScene.isGameRunning = true;
            }
        });

        // Membuat variabel sound kalah
        this.snd_dead = this.sound.add('snd_dead');
        
        // Memasukkan sound klik acak ke dalam array
        this.snd_click = [];
        this.snd_click.push(this.sound.add('snd_klik_1'));
        this.snd_click.push(this.sound.add('snd_klik_2'));
        this.snd_click.push(this.sound.add('snd_klik_3'));
        
        // Mengatur volume klik 50%
        for (let i = 0; i < this.snd_click.length; i++){
            this.snd_click[i].setVolume(0.5);
        }
        
        // Pengaturan looping background
        var bg_x = 1366/2;
        for(let i = 0; i < 2; i++){
            var bg_awal = [];
            var BG = this.add.image(bg_x, 768/2, 'fg_loop_back');
            var FG = this.add.image(bg_x, 768/2, 'fg_loop');
            
            BG.setData('kecepatan', 2);
            FG.setData('kecepatan', 4);
            FG.setDepth(2);
            
            bg_awal.push(BG);
            bg_awal.push(FG);
            this.background.push(bg_awal);
            bg_x += 1366;
        }  
    },

    update: function () {
        if(this.isGameRunning){
            // Sifat karakter: otomatis naik ke atas layar setiap frame
            this.chara.y -= 5;
        
            // Batas karakter agar tidak bablas keluar bawah canvas
            if(this.chara.y > 690) this.chara.y = 690;

            // Pergerakan background parallax
            for(let i = 0; i < this.background.length; i++){
                for(var j = 0; j < this.background[i].length; j++){
                    this.background[i][j].x -= this.background[i][j].getData('kecepatan');
                    if(this.background[i][j].x <= -(1366/2)){
                        var diff = this.background[i][j].x + (1366/2);
                        this.background[i][j].x = 1366 + 1366/2 + diff;
                    }
                }
            }

            // Spawning rintangan/obstacle secara berkala
            if(this.timerHalangan == 0){
                var acak_y = Math.floor((Math.random() * 621) + 60);
                var halanganBaru = this.add.image(1500, acak_y, 'obstc');
                halanganBaru.setOrigin(0,0);
                halanganBaru.setData("status_aktif", true);
                halanganBaru.setData("kecepatan", Math.floor((Math.random() * 15) + 10));
                halanganBaru.setDepth(5);
                this.halangan.push(halanganBaru);
                
                this.timerHalangan = Math.floor((Math.random() * 50) + 10);
            }

            // Menggerakkan rintangan ke kiri dan menghapusnya jika keluar layar
            for(let i = this.halangan.length - 1; i >= 0; i--){
                this.halangan[i].x -= this.halangan[i].getData("kecepatan");
                if(this.halangan[i].x < -200){
                    this.halangan[i].destroy();
                    this.halangan.splice(i, 1);
                    break;
                }
            }
            this.timerHalangan--;
            
            // Penambahan skor jika berhasil melewati rintangan
            for (var i = this.halangan.length - 1; i >= 0; i--) {
                if (this.chara.x > this.halangan[i].x + 50 && this.halangan[i].getData('status_aktif') == true) {
                    this.halangan[i].setData("status_aktif", false);
                    this.score++;
                    this.label_score.setText(this.score);
                }
            }

            // Sistem deteksi tabrakan (Kalah/Game Over)
            for (let i = this.halangan.length - 1; i >= 0; i--) {
                // 1. Cek tabrakan dengan objek rintangan
                if (this.chara.getBounds().contains(this.halangan[i].x, this.halangan[i].y)) {
                    this.halangan[i].setData("status_aktif", false);
                    this.isGameRunning = false;
                    this.snd_dead.play(); // Memainkan audio mati
                    
                    if (this.charaTweens != null) this.charaTweens.stop();
                    
                    var myScene = this;
                    this.charaTweens = this.tweens.add({
                        targets: this.chara,
                        ease: 'Elastic.easeOut',
                        duration: 2000,
                        alpha: 0,
                        onComplete: myScene.gameOver
                    });
                    break;
                }
                
                // 2. Cek jika karakter terbang terlalu tinggi ke atas layar
                if (this.chara.y < -50) {
                    this.isGameRunning = false;
                    this.snd_dead.play(); // FIX: Sudah diperbaiki dari 'sbnd_dead'
                    
                    if (this.charaTweens != null) this.charaTweens.stop();
                    
                    let myScene = this;
                    this.charaTweens = this.tweens.add({
                        targets: this.chara,
                        ease: 'Elastic.easeOut',
                        duration: 2000,
                        alpha: 0,
                        onComplete: myScene.gameOver
                    });
                }
            }
        }
    }
});