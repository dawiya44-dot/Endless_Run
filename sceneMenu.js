var sceneMenu = new Phaser.Class({
    Extends: Phaser.Scene,
    initialize: function(){
        Phaser.Scene.call(this, {"key": "sceneMenu"});
    },
    init(){},
    preload(){
        // Jalur gambar dan audio menu utama menggunakan folder aset manual yang sinkron
        this.load.image('bg_start', 'assets/images/bg_start.png');
        this.load.image('btn_play', 'assets/images/btn_play.png');
        this.load.image('title_game', 'assets/images/title_game.png');
        this.load.image('panel_skor', 'assets/images/panel_skor.png');
        this.load.audio('snd_ambience', 'assets/audio/ambience.mp3');
        this.load.audio('snd_touch', 'assets/audio/touch.mp3');
        this.load.audio('snd_transisi_menu', 'assets/audio/transisi_menu.mp3');
        
        // PERBAIKAN DI SINI: Menambahkan folder 'assets/' di depan folder 'sprite/' agar tekstur ditemukan
        this.load.spritesheet("sps_mummy", "assets/sprite/mummy37x45.png", {
            frameWidth: 37, 
            frameHeight: 45
        });
    },

    create: function(){
        X_POSITION = {
            LEFT: 0,
            CENTER: game.canvas.width / 2,
            RIGHT: game.canvas.width
        };

        Y_POSITION = {
            TOP: 0,
            CENTER: game.canvas.height / 2,
            BOTTOM: game.canvas.height
        };
        
        // Penanda status tombol klik
        var isBtnClicked = false; 

        // Mengatur musik latar belakang game
        if(snd_ambience == null){
            snd_ambience = this.sound.add('snd_ambience');
            snd_ambience.loop = true;
            snd_ambience.setVolume(0.35);
            snd_ambience.play();
        }
        
        // Membuat objek audio interaksi
        this.snd_touch = this.sound.add('snd_touch');
        var snd_transisi = this.sound.add('snd_transisi_menu');
        
        // Mengambil skor tertinggi
        var skorTertinggi = localStorage["highscore"] || 0;
        
        // Menambahkan gambar background menu
        this.add.image(1024/2, 768/2, 'bg_start');

        // Membuat animasi mumi
        this.anims.create({
            key: 'walk', 
            frames: this.anims.generateFrameNumbers("sps_mummy"),
            frameRate: 16,
            repeat: -1 
        });

        // Memunculkan objek mumi, memperbesar skala, dan memutar animasi 'walk'
        const spriteMummy = this.add.sprite(570, 768 / 2 + 150, "sps_mummy");
        spriteMummy.setScale(4);
        spriteMummy.setDepth(10);
        spriteMummy.play('walk');

        // Menambahkan tombol play
        var btnPlay = this.add.image(1024/2, 768/2 + 75, 'btn_play');
        btnPlay.setDepth(10);
        btnPlay.setInteractive(); 

        // Menambahkan judul game
        this.titleGame = this.add.image(1024/2, 200, 'title_game');
        this.titleGame.setDepth(10);
        this.titleGame.y -= 384; 
        this.titleGame.setScale(0); 

        // Membuat panel nilai
        var panelSkor = this.add.image(1024/2, 768-120, 'panel_skor');
        panelSkor.setOrigin(0.5);
        panelSkor.setDepth(10);
        panelSkor.setAlpha(0.8);

        // Menampilkan label teks skor
        var lblSkor = this.add.text(panelSkor.x + 25, panelSkor.y, "High Score : " + skorTertinggi);
        lblSkor.setOrigin(0.5);
        lblSkor.setDepth(10);
        lblSkor.setFontSize(25);
        lblSkor.setTint(0xff732e);

        var diz = this;
        
        // Jalankan animasi drop-down untuk judul game
        this.tweens.add({
            targets: diz.titleGame,
            ease: 'Bounce.easeOut',
            duration: 750,
            delay: 250,
            y: 200,
            scaleX: 1,
            scaleY: 1,
            onComplete: function(){
                if(snd_transisi) snd_transisi.play();
            }
        });

        btnPlay.setScale(0);

        // Jalankan animasi pop-up untuk tombol Play
        this.tweens.add({
            targets: btnPlay,
            ease: 'Back.getOut(1.7)',
            duration: 500,
            delay: 750,
            scaleX: 1,
            scaleY: 1
        });

        // ================= SISTEM INPUT DAN INTERAKSI =================

        this.input.on('gameobjectover', function (pointer, gameObject) {
            console.log('Scene Menu | Object Over');
            if (gameObject == btnPlay) {
                btnPlay.setTint(0x616161); 
            }
        }, this);

        this.input.on('gameobjectout', function (pointer, gameObject) {
            console.log('Scene Menu | Object Out');
            if (gameObject == btnPlay) {
                if (!isBtnClicked) {
                    btnPlay.setTint(0xffffff);
                }
            }
        }, this);

        this.input.on('gameobjectdown', function (pointer, gameObject) {
            console.log('Scene Menu | Object Click');
            if (gameObject == btnPlay) {
                btnPlay.setTint(0x616161);
                isBtnClicked = true;
            }
        }, this);

        this.input.on('gameobjectup', function (pointer, gameObject) {
            console.log('Scene Menu | Object End Click');
            if (gameObject == btnPlay) {
                btnPlay.setTint(0xffffff);
                if(this.snd_touch) this.snd_touch.play();
                this.scene.start('scenePlay');
            }
        }, this);

        this.input.on('pointerup', function (pointer, gameObject) {
            console.log('Scene Menu | Mouse Up');
            isBtnClicked = false;
        }, this);

    },
    update(){}
});